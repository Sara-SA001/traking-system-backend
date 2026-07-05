import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  async create(createStudentDto: CreateStudentDto, userId?: string) {
    const { studentId, ...data } = createStudentDto;

    const existing = await this.prisma.student.findUnique({ where: { studentId } });
    if (existing) {
      throw new ConflictException(`Student with ID ${studentId} already exists`);
    }

    return this.prisma.student.create({
      data: {
        studentId,
        fullName: data.fullName,
        nationalId: data.nationalId,
        phone: data.phone,
        major: data.major,
        semester: data.semester,
        ...(userId && { user: { connect: { id: userId } } }),
      },
      include: { user: true }
    });
  }

  async createMany(createManyDto: CreateStudentDto[]) {
    const results: any[] = [];
    const errors: { studentId: string; error: string }[] = [];

    for (const dto of createManyDto) {
      try {
        const student = await this.create(dto);
        results.push(student);
      } catch (error: any) {
        errors.push({
          studentId: dto.studentId,
          error: error.message || 'Unknown error'
        });
      }
    }

    return {
      success: results.length,
      failed: errors.length,
      total: createManyDto.length,
      results,
      errors
    };
  }

  async findAll() {
    return this.prisma.student.findMany({
      orderBy: { fullName: 'asc' },
      include: {
        user: {
          select: { email: true }
        }
      }
    });
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: {
        user: { select: { email: true } }
      }
    });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async findByUserId(userId: string) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      include: {
        user: { select: { email: true } }
      }
    });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto) {
    const { email, ...studentData } = updateStudentDto;

    const updatePayload: any = { ...studentData };

    if (email) {
      updatePayload.user = {
        update: { email }
      };
    }

    return this.prisma.student.update({
      where: { id },
      data: updatePayload,
      include: { user: true }
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.student.delete({ where: { id } });
  }

  async searchStudents(query: string) {
    return this.prisma.student.findMany({
      where: {
        OR: [
          { fullName: { contains: query, mode: 'insensitive' } },
          { studentId: { contains: query } },
          { nationalId: { contains: query } },
        ]
      },
      include: { user: true },
      take: 20
    });
  }
}