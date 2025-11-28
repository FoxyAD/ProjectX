/**
 * System Setting Entity
 * 
 * Domain: Represents system configuration settings
 * - Storage settings (provider, credentials)
 * - Transcoding settings (quality, codecs)
 * - General app settings
 * 
 * Encrypted sensitive values (passwords, API keys)
 */

export class SystemSetting {
  private readonly _key: string;
  private _value: string;
  private readonly _encrypted: boolean;
  private _updatedAt: Date;

  private constructor(
    key: string,
    value: string,
    encrypted: boolean,
    updatedAt: Date,
  ) {
    this._key = key;
    this._value = value;
    this._encrypted = encrypted;
    this._updatedAt = updatedAt;
  }

  get key(): string {
    return this._key;
  }

  get value(): string {
    return this._value;
  }

  get encrypted(): boolean {
    return this._encrypted;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  public updateValue(newValue: string): void {
    this._value = newValue;
    this._updatedAt = new Date();
  }

  public static create(
    key: string,
    value: string,
    encrypted: boolean = false,
    _id?: string, // Unused but kept for API compatibility
  ): SystemSetting {
    return new SystemSetting(
      key,
      value,
      encrypted,
      new Date(),
    );
  }
}
