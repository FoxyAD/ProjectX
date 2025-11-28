/**
 * Login User DTO (Request)
 * 
 * Presentation Layer: Input validation for authentication
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginUserDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Password123',
    description: 'User password',
  })
  @IsString()
  password!: string;
}
