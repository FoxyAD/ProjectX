/**
 * Login Handler - Unit Tests
 * 
 * Tests the LoginHandler command handler
 * Reference: CODING_STANDARDS.md - Testing section
 * Reference: SECURITY_PLAN.md - Authentication
 */

import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginHandler } from './login.handler';
import { LoginCommand } from './login.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('LoginHandler', () => {
  let handler: LoginHandler;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockJwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    mockUserRepository = {
      findByEmail: jest.fn(),
    } as any;

    mockJwtService = {
      sign: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoginHandler,
        {
          provide: USER_REPOSITORY,
          useValue: mockUserRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    handler = module.get<LoginHandler>(LoginHandler);
  });

  describe('execute', () => {
    const email = 'test@example.com';
    const password = 'password123';

    it('should throw UnauthorizedException when user not found', async () => {
      const command = new LoginCommand(email, password);
      mockUserRepository.findByEmail.mockResolvedValue(null);

      await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when password is incorrect', async () => {
      const command = new LoginCommand(email, password);
      
      const mockUser = {
        id: { value: 'user-123' },
        email: { value: email },
        passwordHash: 'hashed-password',
        role: 'USER',
      };

      mockUserRepository.findByEmail.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
    });

    it('should return tokens when credentials are valid', async () => {
      const command = new LoginCommand(email, password);
      
      const mockUser = {
        id: { value: 'user-123' },
        email: { value: email },
        passwordHash: 'hashed-password',
        role: 'USER',
      };

      mockUserRepository.findByEmail.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.sign.mockReturnValue('mock-token');

      const result = await handler.execute(command);

      expect(result).toHaveProperty('accessToken');
      expect(mockJwtService.sign).toHaveBeenCalled();
    });
  });
});
