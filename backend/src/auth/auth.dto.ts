import { IsEmail, IsOptional, IsString, IsUrl, MaxLength, MinLength, Matches } from 'class-validator';
export class SignupDto {
  @IsString() @MinLength(2) @MaxLength(120) fullName!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(8) @MaxLength(128) @Matches(/[A-Z]/) @Matches(/\d/) @Matches(/[^A-Za-z0-9]/) password!: string;
  @IsString() @MinLength(8) @MaxLength(128) passwordConfirmation!: string;
  @IsOptional() @IsString() @MaxLength(32) referralCode?: string;
}
export class EmailCodeDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Matches(/^\d{6}$/) code!: string;
}
export class EmailDto { @IsEmail() @MaxLength(254) email!: string; }
export class SigninDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(1) @MaxLength(128) password!: string;
}
export class PasscodeSigninDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Matches(/^\d{4}$/) passcode!: string;
}
export class SetLoginPinDto { @IsString() @Matches(/^\d{4}$/) pin!: string; }
export class SetProfilePictureDto { @IsString() @MaxLength(2048) @IsUrl({ protocols: ['https'], require_protocol: true }) profilePictureUrl!: string; }
export class ResetPasswordDto extends EmailCodeDto {
  @IsString() @MinLength(8) @MaxLength(128) @Matches(/[A-Z]/) @Matches(/\d/) @Matches(/[^A-Za-z0-9]/) newPassword!: string;
  @IsString() @MinLength(8) @MaxLength(128) passwordConfirmation!: string;
}
