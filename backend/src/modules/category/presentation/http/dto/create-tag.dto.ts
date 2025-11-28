/**
 * Create Tag DTO
 * 
 * Presentation Layer: Input validation for tag creation
 */

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class CreateTagDto {
  @ApiProperty({
    example: 'blonde',
    description: 'Tag name (2-30 characters)',
    minLength: 2,
    maxLength: 30,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(30)
  name!: string;
}
