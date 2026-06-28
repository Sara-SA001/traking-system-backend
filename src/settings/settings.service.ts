import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getGracePeriod() {
    const setting = await this.prisma.setting.findFirst({
      where: { key: 'GRACE_PERIOD_MINUTES' }
    });
    return setting ? parseInt(setting.value) : 15; // القيمة الافتراضية 15 دقيقة
  }

  async setGracePeriod(minutes: number) {
    return this.prisma.setting.upsert({
      where: { key: 'GRACE_PERIOD_MINUTES' },
      update: { value: minutes.toString() },
      create: { 
        key: 'GRACE_PERIOD_MINUTES', 
        value: minutes.toString(),
        description: 'Grace period in minutes for attendance'
      },
    });
  }

  async getAllSettings() {
    return this.prisma.setting.findMany();
  }
}