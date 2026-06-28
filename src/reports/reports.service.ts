import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  // تقرير حضور شعبة معينة
  async getSectionReport(sectionId: string, dateFrom?: string, dateTo?: string) {
    const whereClause: any = {
      session: { sectionId }
    };

    if (dateFrom || dateTo) {
      whereClause.createdAt = {};
      if (dateFrom) whereClause.createdAt.gte = new Date(dateFrom);
      if (dateTo) whereClause.createdAt.lte = new Date(dateTo);
    }

    const attendances = await this.prisma.attendance.findMany({
      where: whereClause,
      include: {
        student: true,
        session: {
          include: { section: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const summary = {
      total: attendances.length,
      present: attendances.filter(a => a.status === 'PRESENT').length,
      late: attendances.filter(a => a.status === 'LATE').length,
      absent: attendances.filter(a => a.status === 'ABSENT').length,
      attendances
    };

    return summary;
  }

  // تقرير طالب معين
  async getStudentReport(studentId: string) {
    const attendances = await this.prisma.attendance.findMany({
      where: { studentId },
      include: {
        session: {
          include: { section: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (attendances.length === 0) {
      throw new NotFoundException('No attendance records found for this student');
    }

    return {
      studentId,
      totalSessions: attendances.length,
      present: attendances.filter(a => a.status === 'PRESENT').length,
      late: attendances.filter(a => a.status === 'LATE').length,
      absent: attendances.filter(a => a.status === 'ABSENT').length,
      records: attendances
    };
  }

  // تقرير اليوم للمعلم
  async getTodayTeacherReport(teacherId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.prisma.attendance.findMany({
      where: {
        session: {
          section: {
            sectionTeachers: {
              some: { teacherId }
            }
          }
        },
        createdAt: {
          gte: today
        }
      },
      include: {
        student: true,
        session: {
          include: { section: true }
        }
      }
    });
  }
}