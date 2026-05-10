import express, { Request, Response, NextFunction } from 'express';
import session from 'express-session';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import cors from 'cors';
import bcrypt from 'bcrypt';
import pgSession from 'connect-pg-simple';

import './types';
import { pool } from './db.js';

import { protect } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import * as service from './services/service';

// Load environment variables from .env file
dotenv.config();

// Get the port from environment variables or default to 4000
const port = Number(process.env.PORT) || 4000;

// Create an Express application
const app = express();

// Get secret
const sessionSecret = process.env.SESSION_SECRET ?? process.env.SECRET;
if (!sessionSecret) {
    throw new Error('Missing session secret. Set SESSION_SECRET (or SECRET) in server/.env');
}

// Set rate limit
app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // 1000 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
}))

// Set CORS
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));

// Set sessiont
const PgSession = pgSession(session);
app.use(session({
    store: new PgSession({
        pool: pool, // Use the existing PostgreSQL pool
        tableName: 'session', // table name for the sessions
        createTableIfMissing: true, // Automatically create the session table if it doesn't exist, useful for first run
    }),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 1 day
        secure: false, // Set to true if using HTTPS
        httpOnly: true,
    },
}));

// Enable JSON parsing for incoming requests
app.use(express.json());

// Does not need protect because not an authenticated action
app.post('/register', async (req: Request, res: Response, next: NextFunction) => {
    try {
        
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ message: 'Missing username or password.' });

        const user = await service.insertUser(username, password);
        if (!user) return res.status(400).json({ message: 'Failed to create user.' });

        // Inserts session into database and generates cookie
        req.session.userId = user.userid;
        return res.status(201).json(user);

    } catch (error) {
        next(error);
    }
});

app.post('/login', async (req: Request, res: Response, next: NextFunction) => {
    try {

        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ message: 'Missing username or password.' });

        const user = await service.findUserByUsername(username)
        if (!user) return res.status(404).json({ message: 'User does not exist.'});

        const ok = await bcrypt.compare(password, user.password);
        if (!ok) return res.status(400).json({ message: 'Incorrect password.' });

        // Remove password property
        delete user.password;

        req.session.userId = user.userid;
        res.status(200).json(user);

    } catch(error) {
        next(error);
    }
});

app.get('/authenticate', protect, async (req: Request, res: Response, next: NextFunction) => {
    try {

        // ! assertion because this is already checked in protect
        const user = await service.findUserByUserId(req.session.userId!);

        if (!user) {
            return req.session.destroy((error) => {
                if (error) return next(error);

                res.clearCookie('connect.sid');
                return res.status(404).json({ message: 'User no longer exists.' });
            });
        }

        // Does not need to set the req.session.userId because it already exists
        res.status(200).json(user);

    } catch (error) {
        next(error);
    }
});

app.post('/logout', (req: Request, res: Response) => {
    req.session.destroy((error) => {
        if (error) return res.status(500).json({ message: 'Could not logout.' });

        res.clearCookie('connect.sid');
        res.status(200).json({ message: 'Logged out.' });
    });
});

app.delete('/deleteUser', protect, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.session.userId!;
        const deletedCount = await service.deleteUser(userId);
        if (deletedCount === 0) return res.status(404).json({ message: 'User not found' });

        req.session.destroy((error) => {
            if (error) return next(error);
            res.clearCookie('connect.sid');

            res.status(200).json({ message: 'User deleted.' }); 
        });

    } catch (error) {
        next(error);
    }
});

app.post('/click', protect, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { x, y } = req.body;
        if (typeof x !== 'number' || typeof y !== 'number') return res.status(400).json({ message: 'Missing coordinates.' });

        const userId = req.session.userId!;
        const click = await service.insertClick(userId, x, y)

        res.status(201).json(click);
    } catch (error) {
        next(error);
    }
});

app.get('/userClicks', protect, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.session.userId!;
        const clicks = await service.findClicksByUserId(userId);

        res.status(200).json(clicks)
    } catch(error) {
        next(error);
    }
});

app.use(errorHandler);

// For testing
export default app;

// Start the server and listen on the specified port if not in test env

if (process.env.NODE_ENV !== 'test') {
    app.listen(port, () => {
        console.log(`App listening at http://localhost:${port}`);
    });
}