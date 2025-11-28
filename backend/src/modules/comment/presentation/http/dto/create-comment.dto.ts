/**
 * Create Comment DTO
 * 
 * Presentation Layer: Input validation for comment creation
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUUID, MinLength, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    example: 'This is an amazing video! Great content.',
    description: 'Comment content (3-2000 characters)',
    minLength: 3,
    maxLength: 2000,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(2000)
  content!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Parent comment ID for replies (optional)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}
