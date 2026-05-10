import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import app from './server';
import { pool } from './db';

// Needs to be fixed up, delete test user and clicks from database

describe('User Flow Integration Tests', () => {
    
    // Close the DB connection after all tests so Vitest can exit
    afterAll(async () => {
        await pool.end();
    });

    const agent = request.agent(app); // This agent "sticks" to your session

    it('should register a new user', async () => {
        const res = await agent
            .post('/register')
            .send({ username: 'test_dev', password: 'password123' });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('userid');
        expect(res.body.username).toBe('test_dev');
    });

    it('should stay logged in and hit the authenticate route', async () => {
        // Because we use 'agent', the cookie from the previous test is sent automatically
        const res = await agent.get('/authenticate');
        
        expect(res.status).toBe(200);
        expect(res.body.username).toBe('test_dev');
    });

    it('should record a click for the logged-in user', async () => {
        const res = await agent
            .post('/click')
            .send({ x: 42, y: 84 });

        expect(res.status).toBe(201);
    });

    it('should logout successfully', async () => {
        const res = await agent.post('/logout');
        expect(res.status).toBe(200);

        // Verify the session is gone
        const checkAuth = await agent.get('/authenticate');
        expect(checkAuth.status).toBe(401);
    });
});