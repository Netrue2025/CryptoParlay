import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { randomUUID } from 'node:crypto';
import { Model, Types } from 'mongoose';
import { DepositAccount } from '../deposit-accounts/deposit-account.schema.js';
import { ChainPayService } from '../providers/chainpay/chainpay.service.js';
import { ProviderDeposit } from '../deposits/provider-deposit.schema.js';
import { FinanceSettings, FinanceTransaction } from '../finance/finance.schema.js';

@Injectable()
export class WalletService {
  constructor(
    @InjectModel(DepositAccount.name) private readonly accounts: Model<DepositAccount>,
    @InjectModel(ProviderDeposit.name) private readonly providerDeposits: Model<ProviderDeposit>,
    @InjectModel(FinanceSettings.name) private readonly financeSettings: Model<FinanceSettings>,
    @InjectModel(FinanceTransaction.name) private readonly financeTransactions: Model<FinanceTransaction>,
    private readonly config: ConfigService,
    private readonly chainPay: ChainPayService,
  ) {}

  private mode(method?: FinanceSettings['depositMethod']) { return method ?? this.config.get<string>('DEPOSIT_PROVIDER_MODE') ?? 'disabled'; }

  private networkCode(value: string) {
    const normalized = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (normalized.includes('TRC20') || normalized === 'TRON') return 'TRC20';
    if (normalized.includes('BEP20') || normalized === 'BSC' || normalized.includes('BINANCESMARTCHAIN')) return 'BEP20';
    return '';
  }

  private async chainPayAccount(userId: string) {
    const mode = 'chainpay';
    const filter = { userId: new Types.ObjectId(userId), asset: 'USDT', network: 'TRON' };
    let account = await this.accounts.findOne(filter).exec();
    if (account && account.provider !== mode) throw new ConflictException('This deposit account uses a different provider mode. Contact support.');
    if (!account) {
      const reference = `ev_${randomUUID()}`;
      try {
        account = await this.accounts.findOneAndUpdate(filter, { $setOnInsert: { ...filter, provider: mode, externalReference: reference, protocol: 'TRC20', depositAddress: 'PENDING', accountStatus: 'provisioning' } }, { upsert: true, new: true, setDefaultsOnInsert: true }).exec();
      } catch (error) {
        if (!(typeof error === 'object' && error && 'code' in error && error.code === 11000)) throw error;
        account = await this.accounts.findOne(filter).exec();
      }
    }
    if (!account) throw new ConflictException('Could not create a permanent deposit account. Try again.');
    if (account.accountStatus === 'provisioning') {
      const address = await this.chainPay.createDepositAddress(account.externalReference);
      account.providerAddressId = address.id;
      account.depositAddress = address.address;
      account.accountStatus = 'active';
      await account.save();
    }
    return account;
  }

  async depositDetails(userId: string, preferredAddress?: string, preferredNetwork?: string, requestedNetwork?: string) {
    const settings = await this.financeSettings.findOne({ key: 'platform' }).lean().exec();
    const mode = this.mode(settings?.depositMethod);
    const selectedNetwork = requestedNetwork ? this.networkCode(requestedNetwork) : '';
    if (requestedNetwork && !selectedNetwork) throw new BadRequestException('Choose TRC20 or BEP20.');
    if (settings?.depositMethod === 'manual') {
      const depositWallets = settings.depositWallets?.length ? settings.depositWallets : (settings.depositWalletAddress && settings.depositNetwork ? [{ address: settings.depositWalletAddress, network: settings.depositNetwork }] : []);
      const eligibleWallets = selectedNetwork ? depositWallets.filter((wallet) => this.networkCode(wallet.network) === selectedNetwork) : depositWallets;
      if (selectedNetwork && !eligibleWallets.length) throw new BadRequestException(`No deposit wallet is configured for ${selectedNetwork}. Choose another network or contact support.`);
      const preferred = preferredAddress && preferredNetwork && (!selectedNetwork || this.networkCode(preferredNetwork) === selectedNetwork)
        ? eligibleWallets.find((wallet) => wallet.address === preferredAddress && wallet.network === preferredNetwork)
        : undefined;
      const selectedWallet = preferred ?? (eligibleWallets.length ? eligibleWallets[Math.floor(Math.random() * eligibleWallets.length)] : undefined);
      const history = await this.financeTransactions.find({ userId: new Types.ObjectId(userId), type: 'deposit', archivedAt: { $exists: false } }).sort({ createdAt: -1 }).limit(30).lean().exec();
      return { mode: 'manual' as const, liveDepositsDisabled: !selectedWallet,
        account: { asset: 'USDT' as const, network: selectedWallet?.network ?? '', protocol: selectedWallet?.network ?? '', address: selectedWallet?.address ?? '', externalReference: '', status: selectedWallet ? 'active' : 'disabled' },
        depositNetwork: selectedWallet?.network ?? '', depositInstructions: settings.depositInstructions, minimumDeposit: settings.minimumDeposit,
        history: history.map((entry) => ({ id: String(entry._id), amount: String(entry.amount), status: entry.status, description: entry.status === 'cancelled' ? 'Deposit request cancelled' : entry.rejectionReason || `Manual deposit · ${entry.network}`, createdAt: entry.createdAt, cancelledAt: entry.cancelledAt })) };
    }
    if (mode !== 'chainpay') {
      return { mode: 'manual' as const, liveDepositsDisabled: true, account: { asset: 'USDT' as const, network: '', protocol: '', address: '', externalReference: '', status: 'disabled' }, depositNetwork: '', minimumDeposit: settings?.minimumDeposit, history: [] };
    }
    if (selectedNetwork === 'BEP20') throw new BadRequestException('Automated deposits currently support TRC20 only. Select TRC20 or contact support.');
    if (this.config.get<string>('CHAINPAY_LIVE_DEPOSITS_ENABLED') !== 'true') {
      return { mode: 'chainpay' as const, liveDepositsDisabled: true,
        account: { asset: 'USDT' as const, network: 'TRON' as const, protocol: 'TRC20' as const, address: '', externalReference: '', status: 'disabled' }, history: [] };
    }
    const account = await this.chainPayAccount(userId);
    const providerHistory = await this.providerDeposits.find({ userId: new Types.ObjectId(userId), archivedAt: { $exists: false } }).sort({ createdAt: -1 }).limit(30).lean().exec();
    return { mode: 'chainpay' as const, liveDepositsDisabled: false,
      account: { asset: account.asset, network: account.network, protocol: account.protocol, address: account.depositAddress, externalReference: account.externalReference, status: account.accountStatus, createdAt: account.createdAt },
      depositNetwork: 'TRON (TRC20)', history: providerHistory.map((entry) => ({ id: String(entry._id), amount: String(entry.amount), status: entry.status, description: entry.reason, createdAt: entry.createdAt })) };
  }
}
