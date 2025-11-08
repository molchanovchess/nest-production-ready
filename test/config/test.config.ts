export const testConfig = {
  database: {
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'nestjs_password',
    database: 'tasks_e2e',
    synchronize: true,
  },
  app: {
    messagePrefix: 'TestHello',
  },
  auth: {
    jwt: {
      secret: 'test-secret-123',
      expiresIn: '2m',
    },
  },
};
