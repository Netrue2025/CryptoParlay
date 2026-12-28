import { Allow, IsIn, IsNumber, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';

export class SetWithdrawalPinDto { @IsString() @Matches(/^\d{4}$/) pin!: string; }
export class VerifyRegistrationDto { @Allow() response!: unknown; @IsString() @MaxLength(128) challengeId!: string; @IsOptional() @IsString() @MaxLength(60) name?: string; }
export class WithdrawalContextDto {
  @IsNumber({ maxDecimalPlaces: 8 }) @Min(0.01) amount!: number;
  @IsString() @MaxLength(320) destinationAddress!: string;
  @IsIn(['TRC20', 'BEP20']) network!: 'TRC20' | 'BEP20';
  @IsString() @MaxLength(80) source!: string;
}
export class WithdrawalAuthenticationResponseDto extends WithdrawalContextDto { @Allow() response?: unknown; @IsString() @MaxLength(128) challengeId!: string; }
export class WithdrawalVerificationDto extends WithdrawalContextDto {
  @IsOptional() @IsString() @Matches(/^\d{4}$/) pin?: string;
  @IsOptional() @IsString() @MaxLength(256) verificationToken?: string;
}
