/**
 * Approve Creator Application DTO
 * 
 * SECURITY: Input validation for admin approve action
 */

import { IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApproveCreatorApplicationDto {
  @ApiProperty({
    description: 'Admin user ID performing the approval',
    example: '3de4fa2c-94af-4d1a-b638-87ee528962d3',
  })
  @IsString()
  @IsUUID()
  adminId: string;
}
