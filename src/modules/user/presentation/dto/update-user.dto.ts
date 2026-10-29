import { IsEmail, IsEnum, IsOptional, IsString } from "class-validator";
import { UserRole } from "prisma/generated/enums";

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  userName?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;
}
