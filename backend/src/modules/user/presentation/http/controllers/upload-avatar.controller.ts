import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { CommandBus } from '@nestjs/cqrs';
import { UpdateProfileCommand } from '../../../application/commands/update-profile/update-profile.command';

type MulterCallback = (error: Error | null, destination: string) => void;

@ApiTags('users')
@Controller('users')
@Throttle({ default: { limit: 10, ttl: 60000 } }) // SECURITY_PLAN.md: Upload rate limiting
export class UploadAvatarController {
  // Logger removed - not used

  constructor(private readonly commandBus: CommandBus) {}

  @Post('me/avatar')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload user avatar' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: diskStorage({
        destination: (_req: Express.Request, _file: Express.Multer.File, cb: MulterCallback) => {
          const uploadPath = './storage/avatars';
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (_req: Express.Request, file: Express.Multer.File, cb: MulterCallback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `avatar-${uniqueSuffix}${ext}`);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
      },
      fileFilter: (_req: Express.Request, file: Express.Multer.File, cb: any) => {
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

    // Generate URL for the uploaded avatar
    const avatarUrl = `${process.env.STORAGE_LOCAL_URL || 'http://localhost:3000/storage'}/avatars/${file.filename}`;

    // Update user profile with new avatar URL
    const command = new UpdateProfileCommand(user.userId, { avatar: avatarUrl });
    await this.commandBus.execute(command);

    return {
      message: 'Avatar uploaded successfully',
      avatarUrl,
    };
  }
}
