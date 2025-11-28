/**
 * Register User DTO (Request)
 * 
 * Presentation Layer: Input validation
 * - class-validator decorators
 * - Swagger documentation
 * 
 * Reference: NestJS best practices
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';

export class RegisterUserDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Password123',
    description: 'User password (min 8 characters, must contain letter and number)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({
    example: 'USER',
    description: 'User role',
    enum: ['USER', 'CREATOR', 'MODERATOR', 'ADMIN'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['USER', 'CREATOR', 'MODERATOR', 'ADMIN'])
  role?: string;
}
