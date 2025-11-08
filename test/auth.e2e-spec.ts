import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { Role } from 'src/users/models/role.enum';
import { PasswordService } from 'src/users/password/password.service';
import request from 'supertest';

import { AppModule } from './../src/app.module';
import { TestSetup } from './utils/test-setup';

describe('AppController (e2e)', () => {
  let testSetup: TestSetup;

  beforeEach(async () => {
    testSetup = await TestSetup.create(AppModule);
  });

  afterEach(async () => {
    await testSetup.cleanup();
  });

  afterAll(async () => {
    await testSetup.teardown();
  });

  const testUser = {
    email: 'test@example.com',
    password: 'Test!password123',
    name: 'Test User',
  };

  it('shuld include roles in JWT token', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const userRepo = testSetup.app.get(getRepositoryToken(User));

    const hashedPassword = await testSetup.app
      .get(PasswordService)
      .hash(testUser.password);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await userRepo.save({
      ...testUser,
      roles: [Role.ADMIN],
      password: hashedPassword,
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const response = await request(testSetup.app.getHttpServer())
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const decoded = testSetup.app
      .get(JwtService)
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      .verify(response.body.accessToken);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(decoded.roles).toBeDefined();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(decoded.roles).toContain(Role.ADMIN);
  });

  it('/auth/register (POST)', () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return request(testSetup.app.getHttpServer())
      .post('/auth/register')
      .send(testUser)
      .expect(201)
      .then((response) => {
        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('email', testUser.email);
        expect(response.body).not.toHaveProperty('password');
      });
  });

  it('/auth/register (POST) - duplicate email', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await request(testSetup.app.getHttpServer())
      .post('/auth/register')
      .send(testUser);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return request(testSetup.app.getHttpServer())
      .post('/auth/register')
      .send(testUser)
      .expect(409)
      .then((response) => {
        expect(response.body).toHaveProperty(
          'message',
          'User with this email already exists',
        );
      });
  });

  it('/auth/login (POST)', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await request(testSetup.app.getHttpServer())
      .post('/auth/register')
      .send(testUser);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const response = await request(testSetup.app.getHttpServer())
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(response.status).toBe(201);
    expect(
      (response.body as { accessToken: string }).accessToken,
    ).toBeDefined();
  });

  it('should require auth', () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return request(testSetup.app.getHttpServer()).get('/tasks').expect(401);
  });

  it('should allow public route access', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await request(testSetup.app.getHttpServer())
      .post('/auth/register')
      .send(testUser)
      .expect(201);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await request(testSetup.app.getHttpServer())
      .post('/auth/login')
      .send(testUser)
      .expect(201);
  });

  it('/auth/profile (GET)', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await request(testSetup.app.getHttpServer())
      .post('/auth/register')
      .send(testUser);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const response = await request(testSetup.app.getHttpServer())
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    const accessToken = (response.body as { accessToken: string }).accessToken;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return await request(testSetup.app.getHttpServer())
      .get('/auth/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200)
      .then((profileResponse) => {
        expect(profileResponse.body).toHaveProperty('email', testUser.email);
        expect(profileResponse.body).toHaveProperty('name', testUser.name);
        expect(profileResponse.body).not.toHaveProperty('password');
      });
  });

  it('/auth/admin (GET) - should restrict access to admins', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const userRepo = testSetup.app.get(getRepositoryToken(User));

    const hashedPassword = await testSetup.app
      .get(PasswordService)
      .hash(testUser.password);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await userRepo.save({
      ...testUser,
      roles: [Role.ADMIN],
      password: hashedPassword,
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const response = await request(testSetup.app.getHttpServer())
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    const accessToken = (response.body as { accessToken: string }).accessToken;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return request(testSetup.app.getHttpServer())
      .get('/auth/admin')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200)
      .then((adminResponse) => {
        expect(adminResponse.body).toHaveProperty(
          'message',
          'This is for admins only',
        );
      });
  });

  it('/auth/admin (GET) - regular user denied', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const userRepo = testSetup.app.get(getRepositoryToken(User));

    const hashedPassword = await testSetup.app
      .get(PasswordService)
      .hash(testUser.password);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    await userRepo.save({
      ...testUser,
      roles: [Role.USER],
      password: hashedPassword,
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const response = await request(testSetup.app.getHttpServer())
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    const accessToken = (response.body as { accessToken: string }).accessToken;

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return request(testSetup.app.getHttpServer())
      .get('/auth/admin')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);
  });

  it('/auth/register (POST) - attempting to register as admin', async () => {
    const userAdmin = {
      ...testUser,
      roles: [Role.ADMIN],
    };

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await request(testSetup.app.getHttpServer())
      .post('/auth/register')
      .send(userAdmin)
      .expect(201)
      .then((response) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        expect(response.body.roles).toEqual([Role.USER]);
      });
  });
});
