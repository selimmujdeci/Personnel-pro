import bcryptjs from 'bcryptjs';
import { query } from '../db/pool.js';
import { generateToken } from '../utils/jwt.js';
import { User } from '../types/index.js';
import { AppError } from '../middleware/errorHandler.js';

export async function registerUser(email: string, password: string, fullName: string): Promise<{ user: User; token: string }> {
  // Check if user exists
  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw new AppError(400, 'Email already registered');
  }

  // Hash password
  const passwordHash = await bcryptjs.hash(password, 10);

  // Create user
  const result = await query(
    'INSERT INTO users (email, password_hash, full_name, is_premium) VALUES ($1, $2, $3, $4) RETURNING id, email, full_name, is_premium, created_at, updated_at',
    [email, passwordHash, fullName, false]
  );

  const user = result.rows[0] as User;
  const token = generateToken({ id: user.id, email: user.email, is_premium: user.is_premium });

  return { user, token };
}

export async function loginUser(email: string, password: string): Promise<{ user: User; token: string }> {
  const result = await query(
    'SELECT id, email, password_hash, full_name, is_premium, created_at, updated_at FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    throw new AppError(401, 'Invalid email or password');
  }

  const user = result.rows[0];
  const isValidPassword = await bcryptjs.compare(password, user.password_hash);

  if (!isValidPassword) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = generateToken({ id: user.id, email: user.email, is_premium: user.is_premium });

  const userData: User = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    is_premium: user.is_premium,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };

  return { user: userData, token };
}

export async function getUserById(id: number): Promise<User> {
  const result = await query(
    'SELECT id, email, full_name, is_premium, created_at, updated_at FROM users WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'User not found');
  }

  return result.rows[0];
}
