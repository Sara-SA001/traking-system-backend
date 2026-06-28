import { Controller, Get, Post, Param, Body, UseGuards, Req } from '@nestjs/common';
import { QrService } from './qr.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('qr')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QrController {
  constructor(private readonly qrService: QrService) {}

  // توليد QR Code للطالب (Admin أو Teacher)
  @Get('student/:studentId')
  generateQr(@Param('studentId') studentId: string) {
    return this.qrService.generateQrForStudent(studentId);
  }

  // مسح QR Code وتسجيل حضور (Teacher)
  @Post('scan/:sessionId')
@Roles('TEACHER')
async scan(
  @Param('sessionId') sessionId: string,
  @Body('qrData') qrData: string,
  @Req() req: any,
) {
  return this.qrService.scanQr(sessionId, req.user.sub, qrData);
}
}