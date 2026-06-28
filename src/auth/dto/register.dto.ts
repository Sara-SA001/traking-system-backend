import { IsEmail, IsNotEmpty, IsString, IsEnum, IsOptional, IsNumber, IsObject } from 'class-validator';
import { Role } from '@prisma/client';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @IsEnum(Role)
  @IsNotEmpty()
  role!: Role;

  // ==================== حقول خاصة بالطالب ====================
  @IsOptional()
  @IsString()
  studentId?: string;

  @IsOptional()
  @IsString()
  nationalId?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  major?: string;

  @IsOptional()
  @IsNumber()
  semester?: number;

  // ==================== حقول خاصة بالأستاذ ====================
  @IsOptional()
  @IsString()
  employeeId?: string;

  @IsOptional()
  @IsString()
  department?: string;

  // حقول إضافية عامة
  @IsOptional()
  @IsObject()
  extraData?: Record<string, any>;
}