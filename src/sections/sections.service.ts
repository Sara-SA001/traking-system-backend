import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';

@Injectable()
export class SectionsService {
  constructor(private prisma: PrismaService) {}

  async create(createSectionDto: CreateSectionDto) {
    const { name, semester, academicYear } = createSectionDto;

    const existing = await this.prisma.section.findFirst({
      where: { name, semester, academicYear },
    });

    if (existing) {
      throw new ConflictException('Section already exists in this semester/year');
    }

    return this.prisma.section.create({
      data: createSectionDto,
      include: {
        courseSections: {
          include: { course: true }
        }
      },
    });
  }

  async findAll() {
    return this.prisma.section.findMany({
      include: {
        courseSections: {
          include: { course: true }
        },
        sectionTeachers: {
          include: { teacher: { include: { user: true } } }
        }
      },
      orderBy: [
        { academicYear: 'desc' },
        { semester: 'desc' },
        { name: 'asc' }
      ],
    });
  }

  async findOne(id: string) {
    const section = await this.prisma.section.findUnique({
      where: { id },
      include: {
        courseSections: { include: { course: true } },
        sectionTeachers: { include: { teacher: { include: { user: true } } } },
        enrollments: true,
      },
    });

    if (!section) throw new NotFoundException('Section not found');
    return section;
  }

  async update(id: string, updateSectionDto: UpdateSectionDto) {
    await this.findOne(id);
    return this.prisma.section.update({
      where: { id },
      data: updateSectionDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.section.delete({ where: { id } });
  }

  // sections/sections.service.ts
async findMySections(userId: string) {
  try {
    console.log('User ID from token:', userId);

    // 1. نحصل على Teacher Profile ID من User ID
    const teacher = await this.prisma.teacher.findUnique({
      where: { userId },
      select: { id: true }
    });

    if (!teacher) {
      console.log('No teacher profile found');
      return [];
    }

    console.log('Using Teacher Profile ID:', teacher.id);

    // 2. نبحث باستخدام teacherId
    const sections = await this.prisma.section.findMany({
      where: {
        sectionTeachers: {
          some: {
            teacherId: teacher.id
          }
        }
      },
      include: {
        courseSections: { include: { course: true } },
        enrollments: { include: { student: true } },
        _count: { select: { enrollments: true } }
      },
      orderBy: { name: 'asc' }
    });

    console.log(`✅ Found ${sections.length} sections`);
    return sections;

  } catch (error) {
    console.error('Error:', error);
    return [];
  }
}
}