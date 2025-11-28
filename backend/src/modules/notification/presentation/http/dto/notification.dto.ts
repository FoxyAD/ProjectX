/**
 * Notification DTOs
 * 
 * Presentation: API response DTOs
 * CODING_STANDARDS.md: DTOs with proper validation
 */

import { ApiProperty } from '@nestjs/swagger';

export class NotificationDto {
  @ApiProperty({ example: 'uuid-here' })
  id!: string;

  @ApiProperty({ example: 'comment', enum: ['video_upload', 'comment', 'like', 'reply', 'follow'] })
  type!: string;

  @ApiProperty({ example: 'New comment on your video' })
  title!: string;

  @ApiProperty({ example: 'John Doe commented: "Great video!"' })
  message!: string;

  @ApiProperty({ example: '/watch/video-id', required: false })
  link?: string;

  @ApiProperty({ example: false })
  isRead!: boolean;

  @ApiProperty({ example: '2025-11-23T14:30:00Z' })
  createdAt!: Date;
}

export class UnreadCountDto {
  @ApiProperty({ example: 5 })
  count!: number;
}
