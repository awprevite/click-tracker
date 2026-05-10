import { Request, Response, NextFunction } from 'express';

export const errorHandler = ( error: any, req: Request, res: Response, next: NextFunction) => {
    console.error('--- ERROR LOG ---', error.stack);

    if (error.code === '23505') {
        return res.status(409).json({
            status: 'conflict',
            message: 'Username is already taken',
            field: 'username'
        });
    }

    res.status(error.status || 500).json({
        status: 'error',
        message: error.message || 'Internal server error'
    });
}