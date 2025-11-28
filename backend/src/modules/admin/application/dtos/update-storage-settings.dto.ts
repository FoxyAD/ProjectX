/**
 * Update Storage Settings DTO
 * 
 * Application: Data transfer object for storage settings
 */

import { IsString, IsNumber, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateStorageSettingsDto {
  @ApiProperty({
    description: 'Storage provider',
    enum: ['local', 'sftp', 's3', 'wasabi', 'r2', 'backblaze'],
  })
  @IsIn(['local', 'sftp', 's3', 'wasabi', 'r2', 'backblaze'])
  provider: string;

  @ApiPropertyOptional({ description: 'Local base path' })
  @IsOptional()
  @IsString()
  localBasePath?: string;

  @ApiPropertyOptional({ description: 'Local base URL' })
  @IsOptional()
  @IsString()
  localBaseUrl?: string;

  @ApiPropertyOptional({ description: 'SFTP host' })
  @IsOptional()
  @IsString()
  sftpHost?: string;

  @ApiPropertyOptional({ description: 'SFTP port', example: 22 })
  @Type(() => Number)
  @IsOptional()
  @IsNumber({}, { message: 'SFTP port must be a valid number' })
  sftpPort?: number;

  @ApiPropertyOptional({ description: 'SFTP username' })
  @IsOptional()
  @IsString()
  sftpUsername?: string;

  @ApiPropertyOptional({ description: 'SFTP password' })
  @IsOptional()
  @IsString()
  sftpPassword?: string;

  @ApiPropertyOptional({ description: 'SFTP base path' })
  @IsOptional()
  @IsString()
  sftpBasePath?: string;

  @ApiPropertyOptional({ description: 'SFTP public URL' })
  @IsOptional()
  @IsString()
  sftpPublicUrl?: string;

  @ApiPropertyOptional({ description: 'S3 region' })
  @IsOptional()
  @IsString()
  s3Region?: string;

  @ApiPropertyOptional({ description: 'S3 bucket' })
  @IsOptional()
  @IsString()
  s3Bucket?: string;

  @ApiPropertyOptional({ description: 'S3 access key ID' })
  @IsOptional()
  @IsString()
  s3AccessKeyId?: string;

  @ApiPropertyOptional({ description: 'S3 secret access key' })
  @IsOptional()
  @IsString()
  s3SecretAccessKey?: string;

  @ApiPropertyOptional({ description: 'S3 endpoint (for S3-compatible providers)' })
  @IsOptional()
  @IsString()
  s3Endpoint?: string;
}
