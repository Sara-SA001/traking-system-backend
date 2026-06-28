import { IsString, IsOptional, IsUUID, IsDateString, IsNotEmpty } from 'class-validator';

export class MarkAttendanceDto {
  @IsString()
  @IsNotEmpty()
  studentId!: string;

  @IsOptional()
  @IsDateString()           // ← هذا يقبل string بصيغة ISO
  arrivalTime?: string;     // ← غيرناه إلى string

  @IsOptional()
  @IsString()
  notes?: string;
}