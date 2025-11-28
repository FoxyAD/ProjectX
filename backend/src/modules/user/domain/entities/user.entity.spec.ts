/**
 * User Entity Unit Tests
 * 
 * TDD: Tests BEFORE infrastructure implementation
 * Coverage: 100% for domain logic
 * 
 * Reference: MASTER-PLAN - Section 3.2 (TDD)
 */

import { User } from './user.entity';
import { UserRole } from '../value-objects/user-role.vo';
import { UserRegisteredEvent } from '../events/user-registered.event';

describe('User Entity', () => {
  describe('create()', () => {
    it('should create a user with valid data', async () => {
      const user = await User.create('test@example.com', 'Password123');

      expect(user).toBeDefined();
      expect(user.email.value).toBe('test@example.com');
      expect(user.role.value).toBe('USER');
    });

    it('should create user with admin role', async () => {
      const user = await User.create(
        'admin@example.com',
        'AdminPass123',
        UserRole.admin(),
      );

      expect(user.role.value).toBe('ADMIN');
      expect(user.role.isAdmin()).toBe(true);
    });

    it('should emit UserRegisteredEvent on creation', async () => {
      const user = await User.create('test@example.com', 'Password123');

      expect(user.domainEvents).toHaveLength(1);
      expect(user.domainEvents[0]).toBeInstanceOf(UserRegisteredEvent);
      
      const event = user.domainEvents[0] as UserRegisteredEvent;
      expect(event.email).toBe('test@example.com');
    });

    it('should throw error for invalid email', async () => {
      await expect(
        User.create('invalid-email', 'Password123'),
      ).rejects.toThrow('Invalid email format');
    });

    it('should throw error for weak password', async () => {
      await expect(
        User.create('test@example.com', 'weak'),
      ).rejects.toThrow('Password must be at least 8 characters long');
    });

    it('should throw error for password without number', async () => {
      await expect(
        User.create('test@example.com', 'PasswordOnly'),
      ).rejects.toThrow('Password must contain at least one letter and one number');
    });
  });

  describe('restore()', () => {
    it('should restore user from database data', () => {
      const hashedPassword = '$2b$10$fakeHashedPassword';
      const user = User.restore(
        '123e4567-e89b-12d3-a456-426614174000',
        'test@example.com',
        hashedPassword,
        'USER',
        new Date(),
        new Date(),
      );

      expect(user).toBeDefined();
      expect(user.email.value).toBe('test@example.com');
      expect(user.domainEvents).toHaveLength(0); // No events on restore
    });
  });

  describe('verifyPassword()', () => {
    it('should verify correct password', async () => {
      const user = await User.create('test@example.com', 'Password123');
      const isValid = await user.verifyPassword('Password123');

      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const user = await User.create('test@example.com', 'Password123');
      const isValid = await user.verifyPassword('WrongPassword');

      expect(isValid).toBe(false);
    });
  });

  describe('changePassword()', () => {
    it('should change password with correct current password', async () => {
      const user = await User.create('test@example.com', 'Password123');
      await user.changePassword('Password123', 'NewPassword456');

      const isOldValid = await user.verifyPassword('Password123');
      const isNewValid = await user.verifyPassword('NewPassword456');

      expect(isOldValid).toBe(false);
      expect(isNewValid).toBe(true);
    });

    it('should throw error for incorrect current password', async () => {
      const user = await User.create('test@example.com', 'Password123');

      await expect(
        user.changePassword('WrongPassword', 'NewPassword456'),
      ).rejects.toThrow('Current password is incorrect');
    });

    it('should throw error for weak new password', async () => {
      const user = await User.create('test@example.com', 'Password123');

      await expect(
        user.changePassword('Password123', 'weak'),
      ).rejects.toThrow('Password must be at least 8 characters long');
    });
  });

  describe('updateRole()', () => {
    it('should update user role', async () => {
      const user = await User.create('test@example.com', 'Password123');
      expect(user.role.value).toBe('USER');

      user.updateRole(UserRole.creator());
      expect(user.role.value).toBe('CREATOR');
      expect(user.role.canUploadVideos()).toBe(true);
    });
  });

  describe('equals()', () => {
    it('should be equal for same ID', async () => {
      const user1 = await User.create('test@example.com', 'Password123');
      const user2 = User.restore(
        user1.id.value,
        'different@example.com',
        'hash',
        'USER',
        new Date(),
        new Date(),
      );

      expect(user1.equals(user2)).toBe(true);
    });

    it('should not be equal for different IDs', async () => {
      const user1 = await User.create('test1@example.com', 'Password123');
      const user2 = await User.create('test2@example.com', 'Password123');

      expect(user1.equals(user2)).toBe(false);
    });
  });
});
