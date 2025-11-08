import {
  Body,
  Controller,
  Post,
  UseInterceptors,
  ClassSerializerInterceptor,
  Get,
  Request,
  NotFoundException,
} from '@nestjs/common';

import { Public } from '../decorators/public.decorator';
import { Roles } from '../decorators/roles.decorator';
import { CreateUserDto } from '../dto/create-user.dto';
import { LoginDto } from '../dto/login.dto';
import { UserResponseDto } from '../dto/user-response.dto';
import type { AdminResponse } from '../models/admin.response';
import type { AuthRequest } from '../models/auth.request';
import { LoginResponse } from '../models/login.response';
import { Role } from '../models/role.enum';
import { UserService } from '../user/user.service';

import { AuthService } from './auth.service';

@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @Post('register')
  @Public()
  async register(
    @Body() createUserDto: CreateUserDto,
  ): Promise<UserResponseDto> {
    return this.authService.register(createUserDto);
  }

  @Post('login')
  @Public()
  async login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    const accessToken = await this.authService.login(
      loginDto.email,
      loginDto.password,
    );

    return { accessToken };
  }

  @Get('profile')
  async getProfile(@Request() request: AuthRequest): Promise<UserResponseDto> {
    const user = await this.userService.findOne(request.user.sub);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  @Get('admin')
  @Roles(Role.ADMIN)
  adminOnly(): AdminResponse {
    return { message: 'This is for admins only' };
  }
}
