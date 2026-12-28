import { BadRequestException, Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { User } from '../users/user.schema.js';
import { SessionGuard } from '../auth/session.guard.js';
import { WalletService } from './wallet.service.js';

@Controller('wallet')
export class WalletController {
  constructor(private readonly wallet: WalletService) {}
  @Get('deposit-address') @UseGuards(SessionGuard) details(@Req() req: Request & { user?: User }, @Query('asset') asset = 'USDT', @Query('network') network?: string, @Query('wallet') wallet?: string, @Query('walletNetwork') walletNetwork?: string) {
    if (asset !== 'USDT' || (network !== undefined && !network.trim())) throw new BadRequestException('Choose USDT and a supported deposit network.');
    return this.wallet.depositDetails(String(req.user!._id), wallet, walletNetwork, network);
  }
}
