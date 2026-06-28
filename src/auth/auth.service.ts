import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, fullName, role, department } = registerDto;

    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.usersService.create({
      email,
      password: hashedPassword,
      fullName,
      role,
    });

    // إنشاء Profile حسب الدور
    if (role === 'TEACHER') {
      await this.usersService.createTeacherProfile(user.id, {
        employeeId: `TCH${Date.now().toString().slice(-4)}`,
        department: department || 'غير محدد',   // ← هنا يأخذ القيمة من الـ DTO
      });
    } 
    else if (role === 'STUDENT') {
      await this.usersService.createStudentProfile(user.id, {
        studentId: registerDto.studentId || `ST${Date.now().toString().slice(-6)}`,
        fullName: fullName,
      });
    } 
    else if (role === 'ADMIN') {
      await this.usersService.createAdminProfile(user.id);
    }

    return this.loginWithUser(user);
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.usersService.findByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.loginWithUser(user);
  }

  private async loginWithUser(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }
}