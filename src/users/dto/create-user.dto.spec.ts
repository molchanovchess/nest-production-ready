describe('CreateUserDto', () => {
  let dto: CreateUserDto;

  beforeEach(() => {
    dto = new CreateUserDto();
    dto.email = 'test@example.com';
    dto.name = 'Test User';
    dto.password = 'A#assword123';
  });

  it('should validate complete dto', async () => {
    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should fail on invalid email', async () => {
    dto.email = 'invalid-email';

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('email');
    expect(errors[0].constraints).toHaveProperty('isEmail');
  });

  const testPassword = async (password: string, expectedMessage: string) => {
    dto.password = password;
    const errors = await validate(dto);

    const passwordErrors = errors.find(
      (error) => error.property === 'password',
    );

    expect(passwordErrors).toBeDefined();
    const messages = Object.values(passwordErrors?.constraints ?? {});

    expect(messages).toContain(expectedMessage);
  };

  it('should fail without one uppercase letter', async () => {
    await testPassword(
      'password1!',
      'password must contain at least one uppercase letter',
    );
  });

  it('should fail without one lowercase letter', async () => {
    await testPassword(
      'PASSWORD1!',
      'password must contain at least one lowercase letter',
    );
  });

  it('should fail without one number', async () => {
    await testPassword(
      'Password!',
      'password must contain at least one number',
    );
  });

  it('should fail without one special character', async () => {
    await testPassword(
      'Password1',
      'password must contain at least one special character',
    );
  });
});

import { validate } from 'class-validator';

import { CreateUserDto } from './create-user.dto';
