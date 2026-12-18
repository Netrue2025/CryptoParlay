import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module.js';
import { SessionsModule } from '../sessions/sessions.module.js';
import { SessionGuard } from '../auth/session.guard.js';
import { DepositAccountsModule } from '../deposit-accounts/deposit-accounts.module.js';
import { ChainPayModule } from '../providers/chainpay/chainpay.module.js';
import { ProviderDeposit, ProviderDepositSchema } from '../deposits/provider-deposit.schema.js';
import { WalletController } from './wallet.controller.js';
import { WalletService } from './wallet.service.js';
import { FinanceSettings, FinanceSettingsSchema, FinanceTransaction, FinanceTransactionSchema } from '../finance/finance.schema.js';
@Module({ imports: [MongooseModule.forFeature([{ name: ProviderDeposit.name, schema: ProviderDepositSchema }, { name: FinanceSettings.name, schema: FinanceSettingsSchema }, { name: FinanceTransaction.name, schema: FinanceTransactionSchema }]), DepositAccountsModule, UsersModule, SessionsModule, ChainPayModule], controllers: [WalletController], providers: [WalletService, SessionGuard], exports: [WalletService] })
export class WalletModule {}
