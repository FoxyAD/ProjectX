/**
 * Change User Role DTO
 * 
 * Presentation Layer: Input validation for changing user roles
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class ChangeUserRoleDto {
  @ApiProperty({
    example: 'ADMIN',
    description: 'New user role',
    enum: ['USER', 'CREATOR', 'MODERATOR', 'ADMIN'],
  })
  @IsNotEmpty()
  @IsEnum(['USER', 'CREATOR', 'MODERATOR', 'ADMIN'])
  role!: string;
}
