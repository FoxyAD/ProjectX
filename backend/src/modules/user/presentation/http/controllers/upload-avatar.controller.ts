import {
  Controller,
  Post,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { memoryStorage } from 'multer';
import { extname } from 'path';
import { CommandBus } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { UpdateProfileCommand } from '../../../application/commands/update-profile/update-profile.command';
import { UserOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/user.orm-entity';
import { StorageService } from '../../../../storage/application/services/storage.service';

@ApiTags('users')
@Controller('users')
@Throttle({ default: { limit: 10, ttl: 60000 } }) // SECURITY_PLAN.md: Upload rate limiting
export class UploadAvatarController {
  private readonly logger = new Logger(UploadAvatarController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly dataSource: DataSource,
    private readonly storageService: StorageService,
  ) {}

  @Post('me/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(), // Store in memory, then upload to MinIO
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
      fileFilter: (_req: any, file: any, cb: any) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Only image files are allowed!'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadAvatar(
    @CurrentUser() user: CurrentUserData,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    try {
      // Generate unique filename
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = extname(file.originalname);
      const filename = `avatar-${uniqueSuffix}${ext}`;
      
      // Upload to MinIO via StorageService
      const storagePath = `avatars/${user.userId}/${filename}`;
      const avatarUrl = await this.storageService.uploadFile(file.buffer, storagePath);
      
      this.logger.log(`Avatar uploaded to MinIO: ${avatarUrl}`);

      // Update user profile with new avatar URL
      const command = new UpdateProfileCommand(user.userId, { avatar: avatarUrl });
      await this.commandBus.execute(command);

      return {
        message: 'Avatar uploaded successfully',
        avatarUrl,
      };
    } catch (error) {
      this.logger.error('Failed to upload avatar', error);
      throw new BadRequestException('Failed to upload avatar');
    }
  }

  @Delete('me/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete user avatar' })
  async deleteAvatar(@CurrentUser() user: CurrentUserData) {
    try {
      // Get current user avatar directly from DB
      const userRepo = this.dataSource.getRepository(UserOrmEntity);
      const currentUser = await userRepo.findOne({ where: { id: user.userId } });
      
      this.logger.log(`Current avatar URL: ${currentUser?.avatar}`);
      
      if (currentUser?.avatar && currentUser.avatar.length > 0) {
        // Extract storage path from URL
        // URL format: http://162.246.23.119:9000/videos/avatars/{userId}/{filename}
        const avatarUrl = currentUser.avatar;
        const urlParts = avatarUrl.split('/videos/');
        
        this.logger.log(`URL parts: ${JSON.stringify(urlParts)}`);
        
        if (urlParts.length > 1) {
          const storagePath = urlParts[1]; // avatars/{userId}/{filename}
          
          this.logger.log(`Deleting from MinIO path: ${storagePath}`);
          
          // Delete file from MinIO
          try {
            await this.storageService.deleteFile(storagePath);
            this.logger.log(`✅ Avatar file deleted from MinIO: ${storagePath}`);
          } catch (deleteError) {
            this.logger.warn(`⚠️ Failed to delete avatar file from MinIO: ${storagePath}`, deleteError);
            // Continue anyway - file might not exist
          }
        }
      } else {
        this.logger.log(`No avatar to delete for user ${user.userId}`);
      }

      // Update profile to remove avatar URL
      const command = new UpdateProfileCommand(user.userId, { avatar: '' });
      await this.commandBus.execute(command);

      this.logger.log(`Avatar deleted for user ${user.userId}`);

      return {
        message: 'Avatar removed successfully',
      };
    } catch (error) {
      this.logger.error('Failed to delete avatar', error);
      throw new BadRequestException('Failed to delete avatar');
    }
  }
}
