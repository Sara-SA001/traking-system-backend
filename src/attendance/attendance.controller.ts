import { Controller, Post, Get, Body, Param, Query, UseGuards, UsePipes, ValidationPipe, Req } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) { }

  @Post(':sessionId/mark')
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  @Roles('TEACHER')
  markAttendance(
    @Param('sessionId') sessionId: string,
    @Body() dto: MarkAttendanceDto,
    @Req() req: any,
  ) {
    return this.attendanceService.markAttendance(sessionId, req.user.id, dto);
  }

  @Get(':sessionId')
  @Roles('TEACHER', 'ADMIN')
  getSessionAttendance(@Param('sessionId') sessionId: string) {
    return this.attendanceService.findBySession(sessionId);
  }

  @Get(':sectionId/today')
  getTodayAttendance(@Param('sectionId') sectionId: string) {
    return this.attendanceService.getTodayAttendance(sectionId);
  }

  @Get('student/:studentId')
  @Roles('STUDENT', 'TEACHER', 'ADMIN')
  getStudentAttendance(@Param('studentId') studentId: string) {
    return this.attendanceService.findByStudent(studentId);
  }

  @Get(':sectionId')
  getSectionAttendance(
    @Param('sectionId') sectionId: string,
    @Query('date') date?: string,
  ) {
    return this.attendanceService.findBySection(sectionId, date);
  }
}