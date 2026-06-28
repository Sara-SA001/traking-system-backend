import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('grace-period')
  getGracePeriod() {
    return this.settingsService.getGracePeriod();
  }

  @Post('grace-period')
  @Roles('ADMIN')
  setGracePeriod(@Body('minutes') minutes: number) {
    return this.settingsService.setGracePeriod(minutes);
  }

  @Get()
  @Roles('ADMIN')
  getAllSettings() {
    return this.settingsService.getAllSettings();
  }
}