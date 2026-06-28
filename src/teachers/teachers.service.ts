import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AssignTeacherDto } from './dto/assign-teacher.dto';

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  async assignToSection(assignTeacherDto: AssignTeacherDto) {
    const { teacherId, sectionId } = assignTeacherDto;

    const teacher = await this.prisma.teacher.findUnique({ where: { id: teacherId } });
    if (!teacher) throw new NotFoundException('Teacher not found');

    const section = await this.prisma.section.findUnique({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found');

    const existing = await this.prisma.sectionTeacher.findUnique({
      where: { sectionId_teacherId: { sectionId, teacherId } }
    });

    if (existing) throw new ConflictException('Teacher already assigned to this section');

    return this.prisma.sectionTeacher.create({
      data: { teacherId, sectionId },
      include: { 
        teacher: { include: { user: true } },
        section: true 
      }
    });
  }

  async findBySection(sectionId: string) {
    return this.prisma.sectionTeacher.findMany({
      where: { sectionId },
      include: { teacher: { include: { user: true } } }
    });
  }
}