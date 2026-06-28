import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';

@Injectable()
export class EnrollmentsService {
  constructor(private prisma: PrismaService) {}

  async create(createEnrollmentDto: CreateEnrollmentDto) {
    const { studentId, sectionId } = createEnrollmentDto;

    const student = await this.prisma.student.findUnique({ where: { id: studentId } });
    if (!student) throw new NotFoundException('Student not found');

    const section = await this.prisma.section.findUnique({ where: { id: sectionId } });
    if (!section) throw new NotFoundException('Section not found');

    const existing = await this.prisma.enrollment.findUnique({
      where: { studentId_sectionId: { studentId, sectionId } }
    });

    if (existing) throw new ConflictException('Student already enrolled in this section');

    return this.prisma.enrollment.create({
      data: { studentId, sectionId },
      include: { student: true, section: true }
    });
  }

  async findBySection(sectionId: string) {
    return this.prisma.enrollment.findMany({
      where: { sectionId },
      include: { student: true }
    });
  }

  async findByStudent(studentId: string) {
    return this.prisma.enrollment.findMany({
      where: { studentId },
      include: { section: { include: { courseSections: { include: { course: true } } } } }
    });
  }
}