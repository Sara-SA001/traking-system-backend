import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateSectionDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  semester!: string;

  @IsString()
  @IsNotEmpty()
  academicYear!: string;

  @IsString()
  @IsNotEmpty()
  room!: string;

  @IsOptional()
  @IsObject()
  schedule?: object;        // أو Record<string, any>
}