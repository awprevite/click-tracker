import { pool } from '../db';
import bcrypt from 'bcrypt';

export const findUserByUsername = async (username: string) => {
    const r = await pool.query(
        'SELECT userId, username, password FROM users WHERE username = $1',
        [username]
    );
    return r.rows[0];
};
export const findUserByUserId = async (userId: number) => {
    const r = await pool.query(
        'SELECT userId, username FROM users WHERE userId = $1',
        [userId]
    );
    return r.rows[0];
};

export const findClicksByUserId = async (userId: number) => {
    const r = await pool.query(
        'SELECT x, y FROM clicks WHERE userId = $1',
        [userId]
    );
    return r.rows;
};

export const insertUser = async (username: string, password: string) => {
    const hash = await bcrypt.hash(password, 10);
    const r = await pool.query(
        'INSERT INTO users(username, password) VALUES($1, $2) RETURNING userId, username',
        [username, hash]
    );
    return r.rows[0];
};

export const insertClick = async (userId: number, x: number, y: number) => {
    const r = await pool.query(
        'INSERT INTO clicks(userId, x, y) VALUES($1, $2, $3) RETURNING x, y',
        [userId, x, y]
    );
    return r.rows[0];
};

export const deleteUser = async (userId: number) => {
    const r = await pool.query(
        'DELETE FROM users WHERE userId = $1',
        [userId]
    );

    deleteUserClicks(userId);
    
    return r.rowCount;
};

export const deleteUserClicks = async (userId: number) => {
    const r = await pool.query(
        'DELETE FROM clicks WHERE userID = $1',
        [userId]
    );
    return r.rowCount;
};