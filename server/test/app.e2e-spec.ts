import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { AppModule } from '../src/app.module';

describe('Tasks API (e2e)', () => {
  let app: INestApplication<App>;
  let mongo: MongoMemoryServer;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri();
  });

  afterAll(async () => {
    await mongo?.stop();
  });

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app?.close();
  });

  it('GET /api — API root', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty('name', 'calendar-api');
        expect(res.body).toHaveProperty('tasks', '/api/tasks');
        expect(res.body).toHaveProperty(
          'holidays',
          '/api/holidays/:year?country=XX',
        );
      });
  });

  it('GET /api/tasks?from&to — task list', () => {
    return request(app.getHttpServer())
      .get('/api/tasks')
      .query({ from: '2025-01-01', to: '2025-01-31' })
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
      });
  });

  it('GET /api/tasks without query — 400', () => {
    return request(app.getHttpServer()).get('/api/tasks').expect(400);
  });

  it('GET /api/holidays/:year without country query — 200', () => {
    return request(app.getHttpServer())
      .get('/api/holidays/2025')
      .expect(200)
      .expect((res) => {
        expect(typeof res.body).toBe('object');
        expect(res.body).not.toBeNull();
      });
  });
});
