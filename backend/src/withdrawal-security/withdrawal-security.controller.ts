import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from '@simplewebauthn/server';
import { OriginGuard } from '../auth/origin.guard.js';
import { SessionGuard } from '../auth/session.guard.js';
import { User } from '../users/user.schema.js';
import { SetWithdrawalPinDto, VerifyRegistrationDto, WithdrawalAuthenticationResponseDto, WithdrawalContextDto } from './withdrawal-security.dto.js';
import { WithdrawalSecurityService } from './withdrawal-security.service.js';
import type { Response } from 'express';
import { IsEmail, IsObject, IsString, Matches } from 'class-validator';
import { SESSION_COOKIE } from '../sessions/sessions.service.js';

class LoginPasskeyOptionsDto { @IsEmail() email!: string; }
class LoginPasskeyVerifyDto {
  @IsEmail() email!: string;
  @IsString() @Matches(/^[A-Za-z0-9_-]{32}$/) challengeId!: string;
  @IsObject() response!: AuthenticationResponseJSON;
}
const loginCookieOptions = (expires: Date) => {
  const production = process.env.NODE_ENV === 'production';
  const configured = process.env.SESSION_SAME_SITE;
  const sameSite: 'none' | 'strict' | 'lax' = configured === 'none' || configured === 'strict' || configured === 'lax' ? configured : production ? 'none' : 'lax';
  return { httpOnly: true, secure: production || sameSite === 'none', sameSite, path: '/', expires, maxAge: expires.getTime() - Date.now() };
};

@Controller('withdrawal-security')
@UseGuards(SessionGuard)
export class WithdrawalSecurityController {
  constructor(private readonly security: WithdrawalSecurityService) {}
  @Get('status') status(@Req() req: Request & { user?: User }) { return this.security.status(String(req.user!._id)); }
  @Post('pin') @UseGuards(OriginGuard) setPin(@Req() req: Request & { user?: User }, @Body() body: SetWithdrawalPinDto) { return this.security.setPin(String(req.user!._id), body.pin); }
  @Post('passkey/registration-options') @UseGuards(OriginGuard) registrationOptions(@Req() req: Request & { user?: User }) { return this.security.registrationOptions(String(req.user!._id)); }
  @Post('passkey/registration-verification') @UseGuards(OriginGuard) verifyRegistration(@Req() req: Request & { user?: User }, @Body() body: VerifyRegistrationDto) { return this.security.verifyRegistration(String(req.user!._id), body.response as RegistrationResponseJSON, body.name, body.challengeId); }
  @Post('passkey/authentication-options') @UseGuards(OriginGuard) authenticationOptions(@Req() req: Request & { user?: User }, @Body() body: WithdrawalContextDto) { return this.security.authenticationOptions(String(req.user!._id), body); }
  @Post('passkey/authentication-verification') @UseGuards(OriginGuard) verifyAuthentication(@Req() req: Request & { user?: User }, @Body() body: WithdrawalAuthenticationResponseDto) { return this.security.verifyAuthentication(String(req.user!._id), body.response as AuthenticationResponseJSON, body, body.challengeId); }
}

@Controller('auth/passkey')
export class LoginPasskeyController {
  constructor(private readonly security: WithdrawalSecurityService) {}
  @Post('options') @UseGuards(OriginGuard)
  options(@Body() body: LoginPasskeyOptionsDto) { return this.security.loginAuthenticationOptions(body.email); }
  @Post('verify') @UseGuards(OriginGuard)
  async verify(@Body() body: LoginPasskeyVerifyDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.security.verifyLoginAuthentication(body.email, body.response, body.challengeId);
    response.cookie(SESSION_COOKIE, result.session.token, loginCookieOptions(result.session.expiresAt));
    return { user: { id: String(result.user._id), fullName: result.user.fullName, email: result.user.email, role: result.user.role } };
  }
}
