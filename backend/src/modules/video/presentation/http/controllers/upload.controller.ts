/**
 * Video Upload Controller
 * 
 * Handles video file uploads with multipart/form-data
 */

import { 
  Controller, 
  Post, 
  UseGuards, 
  UseInterceptors, 
  UploadedFile,
  Body,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { Throttle } from '@nestjs/throttler';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const multer = require('multer');
const { diskStorage } = multer;
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { CreateVideoCommand } from '../../../application/commands/create-video/create-video.command';
import * as fs from 'fs/promises';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MulterCallback = (error: Error | null, destination: string) => void;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MulterFileFilter = (error: Error | null, acceptFile: boolean) => void;

@ApiTags('videos')
@Controller('videos')
export class UploadController {
  private readonly logger = new Logger(UploadController.name);

  constructor(private readonly commandBus: CommandBus) {}

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 3600000 } }) // 10 uploads per hour per SECURITY_PLAN.md line 69
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload video file' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('video', {
      storage: diskStorage({
        destination: async (_req: Express.Request, _file: Express.Multer.File, cb: MulterCallback) => {
          const uploadPath = './storage/uploads';
          try {
            await fs.mkdir(uploadPath, { recursive: true });
            cb(null, uploadPath);
          } catch (error) {
            cb(error as Error, uploadPath);
          }
        },
        filename: (_req: Express.Request, file: Express.Multer.File, cb: MulterCallback) => {
          const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024 * 1024, // 5GB max
      },
      fileFilter: (_req: Express.Request, file: Express.Multer.File, cb: MulterFileFilter) => {
        const allowedMimes = [
          'video/mp4',
          'video/webm',
          'video/ogg',
          'video/quicktime',
          'video/x-msvideo',
          'video/x-matroska',
        ];
        
        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Invalid file type. Only video files allowed.'), false);
        }
      },
    }),
  )
  async uploadVideo(
    @UploadedFile() file: Express.Multer.File,
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('tagIds') tagIds: string,
    @CurrentUser() user: CurrentUserData,
  ) {
    this.logger.log(`📤 Upload attempt | User: ${user.userId} | Title: ${title}`);
    
    if (!file) {
      this.logger.warn(`⚠️  Upload failed - No file provided | User: ${user.userId}`);
      throw new BadRequestException('No video file provided');
    }

    if (!title) {
      this.logger.warn(`⚠️  Upload failed - No title | User: ${user.userId}`);
      throw new BadRequestException('Title is required');
    }

    // Parse tagIds from JSON string if provided
    let parsedTagIds: string[] | undefined;
    if (tagIds) {
      try {
        parsedTagIds = JSON.parse(tagIds);
      } catch (e) {
        this.logger.warn(`⚠️  Invalid tagIds format: ${tagIds}`);
        parsedTagIds = undefined;
      }
    }

    // Create video in database WITH filePath
    // IMPORTANT: Use relative path WITHOUT ./ prefix for consistency with grabbed videos
    // Format: uploads/filename.mp4 (not ./storage/uploads/filename.mp4)
    const filePath = `uploads/${file.filename}`;
    const command = new CreateVideoCommand(
      title,
      description || '',
      user.userId,
      filePath, // Relative path from storage root
      parsedTagIds, // Tags from upload form
    );

    const videoId = await this.commandBus.execute(command);

    this.logger.log(`✅ Upload successful | Video ID: ${videoId} | User: ${user.userId} | Size: ${(file.size / 1024 / 1024).toFixed(2)}MB | File: ${file.filename}${parsedTagIds ? ` | Tags: ${parsedTagIds.length}` : ''}`);

    return {
      id: videoId,
      message: 'Video uploaded successfully and transcoding started',
      filename: file.filename,
      size: file.size,
      path: filePath,
    };
  }
}
