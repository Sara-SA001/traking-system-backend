import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingsService } from '../settings/settings.service';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    private prisma: PrismaService,
    private settingsService: SettingsService,   // ← تم إضافته
  ) { }

  async markAttendance(sessionId: string, teacherId: string, dto: MarkAttendanceDto) {
    const { studentId, arrivalTime: arrivalTimeStr, notes } = dto;

    const session = await this.prisma.session.findUnique({
      where: {
        id: sessionId,
        isActive: true
      },
      include: { section: true }
    });

    if (!session) {
      throw new BadRequestException('Session is not active or not found');
    }

    const student = await this.prisma.student.findUnique({
      where: { studentId }
    });

    if (!student) {
      throw new NotFoundException(`Student with studentId ${studentId} not found`);
    }

    // التحقق من صلاحية المعلم (اختياري لكن موصى)
    const isAssigned = await this.prisma.sectionTeacher.findFirst({
      where: { sectionId: session.sectionId, teacherId }
    });
    if (!isAssigned) {
      throw new BadRequestException('You are not assigned to this section');
    }

    const gracePeriod = await this.settingsService.getGracePeriod();

    let status: 'PRESENT' | 'LATE' = 'PRESENT';
    let lateMinutes = 0;
    let parsedArrivalTime: Date | null = null;

    if (arrivalTimeStr) {
      parsedArrivalTime = new Date(arrivalTimeStr);
      const sessionStart = session.startTime || new Date(session.date);
      lateMinutes = Math.floor((parsedArrivalTime.getTime() - sessionStart.getTime()) / 60000);

      if (lateMinutes > gracePeriod) {
        status = 'LATE';
      }
    }

    // حذف أي سجل سابق
    await this.prisma.attendance.deleteMany({
      where: { sessionId, studentId: student.id }
    });

    return this.prisma.attendance.create({
      data: {
        sessionId,
        studentId: student.id,
        status,
        arrivalTime: parsedArrivalTime,
        lateMinutes,
        notes: notes || null,
      },
      include: {
        student: true,
        session: { include: { section: true } }
      }
    });
  }

  async findBySection(sessionId: string, date?: string) {
    return this.prisma.attendance.findMany({
      where: {
        sessionId,
        ...(date && {
          session: {
            date: new Date(date)
          }
        })
      },
      include: { student: true },
      orderBy: { student: { fullName: 'asc' } }
    });
  }

  async findBySession(sessionId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        section: true,
        attendances: {
          include: {
            student: true
          },
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return {
      session,
      attendances: session.attendances,
      totalStudents: session.attendances.length,
      present: session.attendances.filter(a => a.status === 'PRESENT').length,
      late: session.attendances.filter(a => a.status === 'LATE').length,
      absent: 0, // يمكن حسابه لاحقاً إذا أردنا
    };
  }

  async findByStudent(studentId: string) {
    return this.prisma.attendance.findMany({
      where: { studentId },
      include: {
        session: {
          include: {
            section: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTodayAttendance(sectionId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.prisma.attendance.findMany({
      where: {
        session: {
          sectionId,
          date: {
            gte: today,
            lt: tomorrow,
          },
        },
      },
      include: { student: true },
      orderBy: { student: { fullName: 'asc' } },
    });
  }
}