import { query } from '../db/pool.js';
import { Personnel } from '../types/index.js';
import { AppError } from '../middleware/errorHandler.js';

export async function createPersonnel(
  userId: number,
  name: string,
  position: string,
  monthlySalary: number,
  phone?: string,
  email?: string
): Promise<Personnel> {
  const result = await query(
    'INSERT INTO personnel (user_id, name, position, monthly_salary, phone, email) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [userId, name, position, monthlySalary, phone, email]
  );
  return result.rows[0];
}

export async function getPersonnelByUserId(userId: number): Promise<Personnel[]> {
  const result = await query(
    'SELECT * FROM personnel WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

export async function getPersonnelById(id: number, userId: number): Promise<Personnel> {
  const result = await query(
    'SELECT * FROM personnel WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'Personnel not found');
  }

  return result.rows[0];
}

export async function updatePersonnel(
  id: number,
  userId: number,
  updates: Partial<Personnel>
): Promise<Personnel> {
  const { name, position, monthly_salary, phone, email, is_active } = updates;

  const result = await query(
    `UPDATE personnel 
     SET name = COALESCE($1, name),
         position = COALESCE($2, position),
         monthly_salary = COALESCE($3, monthly_salary),
         phone = COALESCE($4, phone),
         email = COALESCE($5, email),
         is_active = COALESCE($6, is_active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $7 AND user_id = $8
     RETURNING *`,
    [name, position, monthly_salary, phone, email, is_active, id, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'Personnel not found');
  }

  return result.rows[0];
}

export async function deletePersonnel(id: number, userId: number): Promise<void> {
  const result = await query(
    'DELETE FROM personnel WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rowCount === 0) {
    throw new AppError(404, 'Personnel not found');
  }
}

export async function getActivePersonnelCount(userId: number): Promise<number> {
  const result = await query(
    'SELECT COUNT(*) as count FROM personnel WHERE user_id = $1 AND is_active = TRUE',
    [userId]
  );
  return parseInt(result.rows[0].count);
}
