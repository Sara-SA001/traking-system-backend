import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSessionDto } from './dto/create-session.dto';

@Injectable()
export class SessionsService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateSessionDto, userId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });

    if (!teacher) {
      throw new BadRequestException('Teacher profile not found');
    }

    const sectionTeacher = await this.prisma.sectionTeacher.findFirst({
      where: { sectionId: dto.sectionId, teacherId: teacher.id }
    });

    if (!sectionTeacher) {
      throw new BadRequestException('You are not assigned to this section');
    }

    return this.prisma.session.create({
      data: {
        title: dto.title,
        sectionId: dto.sectionId,
        startTime: new Date(),
        isActive: true,
      },
      include: { section: true }
    });
  }

  async findBySection(sectionId: string) {
    return this.prisma.session.findMany({
      where: { sectionId },
      orderBy: { createdAt: 'desc' },
      include: {
        attendances: {
          include: { student: true }
        }
      }
    });
  }

  async startSession(id: string, userId: string) {
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });

    if (!teacher) {
      throw new BadRequestException('Teacher profile not found');
    }

    const session = await this.prisma.session.findUnique({ where: { id } });
    if (!session) throw new NotFoundException('Session not found');

    return this.prisma.session.update({
      where: { id },
      data: { isActive: true, startTime: new Date() }
    });
  }

  async endSession(id: string) {
    const session = await this.prisma.session.findUnique({ where: { id } });
    if (!session) throw new NotFoundException('Session not found');

    return this.prisma.session.update({
      where: { id },
      data: { isActive: false, endTime: new Date() }
    });
  }
}