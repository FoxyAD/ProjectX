/**
 * Update Storage Settings Command
 * 
 * CQRS: Command to update storage configuration
 * Passes full DTO to Handler for validation and processing
 */

import { UpdateStorageSettingsDto } from '../../dtos/update-storage-settings.dto';

export class UpdateStorageSettingsCommand {
  constructor(
    public readonly provider: string,
    public readonly dto: UpdateStorageSettingsDto,
  ) {}
}
