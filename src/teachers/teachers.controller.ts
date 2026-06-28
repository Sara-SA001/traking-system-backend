import { Controller, Post, Get, Body, Param, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { AssignTeacherDto } from './dto/assign-teacher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Post('assign')
  @Roles('ADMIN')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  assignToSection(@Body() assignTeacherDto: AssignTeacherDto) {
    return this.teachersService.assignToSection(assignTeacherDto);
  }

  @Get('section/:sectionId')
  findBySection(@Param('sectionId') sectionId: string) {
    return this.teachersService.findBySection(sectionId);
  }
}