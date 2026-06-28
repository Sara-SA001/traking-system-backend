import { Controller, Post, Get, Param, Body, UseGuards, Req } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateSessionDto } from './dto/create-session.dto';

@Controller('sessions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('TEACHER')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) { }

  @Post()
  create(@Body() dto: CreateSessionDto, @Req() req: any) {
    return this.sessionsService.create(dto, req.user.id);
  }

  @Get('section/:sectionId')
  findBySection(@Param('sectionId') sectionId: string) {
    return this.sessionsService.findBySection(sectionId);
  }

  @Post(':id/start')
  start(@Param('id') id: string, @Req() req: any) {
    return this.sessionsService.startSession(id, req.user.id);
  }

  @Post(':id/end')
  end(@Param('id') id: string) {
    return this.sessionsService.endSession(id);
  }
}