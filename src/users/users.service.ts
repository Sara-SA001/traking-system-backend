import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    email: string;
    password: string;
    fullName: string;
    role: Role;
  }) {
    return this.prisma.user.create({ data });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        teacher: true,
        student: true,
        admin: true,
      },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        teacher: true,
        student: true,
        admin: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findAll() {
    return this.prisma.user.findMany({
      include: {
        teacher: true,
        student: true,
        admin: true,
      },
      orderBy: { fullName: 'asc' },
    });
  }

  async update(id: string, updateData: any) {
    await this.findById(id);
    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    await this.findById(id);
    return this.prisma.user.delete({ where: { id } });
  }

  // Profiles
  async createTeacherProfile(userId: string, data: { employeeId?: string; department?: string }) {
    return this.prisma.teacher.create({
      data: {
        userId,
        employeeId: data.employeeId || `TCH${Date.now().toString().slice(-4)}`,
        department: data.department || 'غير محدد',
      },
    });
  }

async createStudentProfile(userId: string, data: any) {
  const { studentId, ...profileData } = data;

  // Upsert بدلاً من Create فقط
  return this.prisma.student.upsert({
    where: { studentId },
    update: {
      userId: userId,           // ربط الحساب الموجود
      fullName: profileData.fullName,
      nationalId: profileData.nationalId,
      phone: profileData.phone,
      major: profileData.major,
      semester: profileData.semester,
    },
    create: {
      studentId,
      fullName: profileData.fullName,
      nationalId: profileData.nationalId,
      phone: profileData.phone,
      major: profileData.major,
      semester: profileData.semester,
      userId: userId,
    },
    include: { user: true }
  });
}

  async createAdminProfile(userId: string) {
    return this.prisma.admin.create({ data: { userId } });
  }
}