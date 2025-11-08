import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';

import { PasswordService } from './password.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn((password: string) => {
    return `hashed-${password}`;
  }),
  compare: jest.fn((password: string, hash: string) => {
    return hash === `hashed-${password}`;
  }),
}));

describe('PasswordService', () => {
  let service: PasswordService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PasswordService],
    }).compile();

    service = module.get<PasswordService>(PasswordService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should hash a password', async () => {
    const mockHash = 'hashed-mypassword';

    (bcrypt.hash as jest.Mock).mockResolvedValueOnce(mockHash);
    const password = 'mypassword';
    const result = await service['hash'](password);

    expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
    expect(result).toBe(mockHash);
  });

  it('should verify a password against a hash', async () => {
    const password = 'mypassword';
    const hash = 'hashed-mypassword';

    const isMatch = await service.verify(password, hash);

    expect(bcrypt.compare).toHaveBeenCalledWith(password, hash);
    expect(isMatch).toBe(true);
  });

  it('should return false for non-matching password and hash', async () => {
    const password = 'mypassword';
    const hash = 'hashed-otherpassword';

    const isMatch = await service.verify(password, hash);

    expect(bcrypt.compare).toHaveBeenCalledWith(password, hash);
    expect(isMatch).toBe(false);
  });
});
