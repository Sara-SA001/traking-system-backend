import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) { }

  async create(createStudentDto: CreateStudentDto, userId?: string) {
    const { studentId, ...data } = createStudentDto;

    // التحقق + Upsert (تحديث إذا موجود)
    return this.prisma.student.upsert({
      where: { studentId },
      update: {
        fullName: data.fullName,
        nationalId: data.nationalId,
        phone: data.phone,
        major: data.major,
        semester: data.semester,
        ...(userId && { user: { connect: { id: userId } } }),
      },
      create: {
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
    });
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto) {
    const student = await this.findOne(id);

    const { email, ...studentData } = updateStudentDto;

    const updateData: any = {
      ...studentData,
    };

    // If email is provided, update the associated user
    if (email && student.userId) {
      updateData.user = {
        update: {
          email,
        },
      };
    }

    return this.prisma.student.update({
      where: { id },
      data: updateData,
      include: { user: true },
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