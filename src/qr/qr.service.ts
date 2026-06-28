import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service';
import { AttendanceService } from '../attendance/attendance.service';
import { MarkAttendanceDto } from '../attendance/dto/mark-attendance.dto';

@Injectable()
export class QrService {
  constructor(
    private prisma: PrismaService,
    private attendanceService: AttendanceService,
  ) {}

  // توليد QR Code للطالب
  async generateQrForStudent(studentId: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) throw new NotFoundException('Student not found');

    const qrData = {
      studentId: student.studentId,
      fullName: student.fullName,
      timestamp: new Date().toISOString(),
    };

    const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
      width: 300,
      margin: 1,
      color: { dark: '#000000', light: '#ffffff' },
    });

    return {
      studentId: student.studentId,
      fullName: student.fullName,
      qrCode: qrCodeDataUrl,   // Base64 Image
    };
  }

  // معالجة مسح QR Code (من الأستاذ)
  async scanQr(sessionId: string, teacherId: string, qrData: string) {
  try {
    const parsedData = JSON.parse(qrData);
    const studentId = parsedData.studentId;   // الرقم الجامعي

    if (!studentId) {
      throw new BadRequestException('Invalid QR Code');
    }

    const dto: MarkAttendanceDto = {
      studentId,
      arrivalTime: new Date().toISOString(),
      notes: 'Marked via QR Code',
    };

    return this.attendanceService.markAttendance(sessionId, teacherId, dto);
  } catch (error) {
    throw new BadRequestException('Invalid QR Code data');
  }
}
}