import request from 'supertest';
import app from '../app.js';

const AUTH_HEADER = 'Bearer test-firebase-token';

describe('Config API', () => {
    let createdConfigId;
    let initialUpdatedAt;

    describe('POST /api/configs', () => {
        it('should create a new config and return 201', async () => {
            const newConfig = {
                parameterKey: 'Test Config',
                value: 'Test Value',
                description: 'Some desc',
            };
            const res = await request(app)
                .post('/api/configs')
                .set('Authorization', AUTH_HEADER)
                .send(newConfig);
            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('id');
            expect(res.body.parameterKey).toBe(newConfig.parameterKey);
            expect(res.body.value).toBe(newConfig.value);

            createdConfigId = res.body.id;
            initialUpdatedAt = res.body.updatedAt;
        });
        it('should return 401 without an auth token', async () => {
            const res = await request(app)
                .post('/api/configs')
                .send({ parameterKey: 'k', value: 'v' });
            expect(res.statusCode).toBe(401);
        });

        it('should return 400 for missing required fields', async () => {
            const res = await request(app)
                .post('/api/configs')
                .set('Authorization', AUTH_HEADER)
                .send({ description: 'Missing parameterKey and value' });
            expect(res.statusCode).toBe(400);
        });
    });
    describe('GET /api/configs', () => {
        it('should return the list of configs', async () => {
            const res = await request(app)
                .get('/api/configs')
                .set('Authorization', AUTH_HEADER);
            expect(res.statusCode).toEqual(200);
            expect(Array.isArray(res.body)).toBe(true);
        });
    });
    describe('PUT /api/configs/:id', () => {
        it('should update the config and return 200', async () => {
            const updatedConfig = {
                parameterKey: 'Updated config',
                value: 'Updated val',
                description: 'Updated desc',
            };
            const res = await request(app)
                .put(`/api/configs/${createdConfigId}`)
                .set('Authorization', AUTH_HEADER)
                .send({ updatedData: updatedConfig, lastUpdated: initialUpdatedAt });
            expect(res.statusCode).toEqual(200);
            expect(res.body.parameterKey).toBe(updatedConfig.parameterKey);
            expect(res.body.updatedAt).not.toBe(initialUpdatedAt);
        });
        it('should return 409 for an outdated lastUpdated timestamp', async () => {
            const res = await request(app)
                .put(`/api/configs/${createdConfigId}`)
                .set('Authorization', AUTH_HEADER)
                .send({
                    updatedData: {
                        parameterKey: 'Outdated Update',
                        value: 'Outdated Value',
                        description: 'Outdated desc',
                    },
                    lastUpdated: 111111111111111,
                });
            expect(res.statusCode).toBe(409);
        });
    });
    describe('DELETE /api/configs/:id', () => {
        it('should delete the config and return 200', async () => {
            const res = await request(app)
                .delete(`/api/configs/${createdConfigId}`)
                .set('Authorization', AUTH_HEADER);
            expect(res.statusCode).toBe(200);
        });

        it('should return 404 if config does not exist', async () => {
            const res = await request(app)
                .delete('/api/configs/non-existent-id')
                .set('Authorization', AUTH_HEADER);
            expect(res.statusCode).toBe(404);
        });
    });
});
