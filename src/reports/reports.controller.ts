// reports/reports.controller.ts
import { Controller, Get, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('section/:sectionId')
  @Roles('TEACHER', 'ADMIN')
  sectionReport(
    @Param('sectionId') sectionId: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string
  ) {
    return this.reportsService.getSectionReport(sectionId, dateFrom, dateTo);
  }

  @Get('student/:studentId')
  @Roles('ADMIN')
  studentReport(@Param('studentId') studentId: string) {
    return this.reportsService.getStudentReport(studentId);
  }
}