import { query } from '../db/pool.js';
import { Project } from '../types/index.js';
import { AppError } from '../middleware/errorHandler.js';

export async function createProject(
  userId: number,
  name: string,
  description?: string
): Promise<Project> {
  // Check premium limit
  const countResult = await query(
    'SELECT COUNT(*) as count FROM projects WHERE user_id = $1 AND status = $2',
    [userId, 'ACTIVE']
  );

  const activeCount = parseInt(countResult.rows[0].count);

  // Check if user is premium
  const userResult = await query('SELECT is_premium FROM users WHERE id = $1', [userId]);
  const isPremium = userResult.rows[0].is_premium;

  if (!isPremium && activeCount >= 3) {
    throw new AppError(403, 'Premium required: Maximum 3 active projects');
  }

  const result = await query(
    `INSERT INTO projects (user_id, name, description, status)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, name, description, 'ACTIVE']
  );

  return result.rows[0];
}

export async function getProjectsByUser(userId: number): Promise<Project[]> {
  const result = await query(
    'SELECT * FROM projects WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

export async function getProjectById(id: number, userId: number): Promise<Project> {
  const result = await query(
    'SELECT * FROM projects WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'Project not found');
  }

  return result.rows[0];
}

export async function updateProject(
  id: number,
  userId: number,
  updates: Partial<Project>
): Promise<Project> {
  const { name, description, status } = updates;

  const result = await query(
    `UPDATE projects 
     SET name = COALESCE($1, name),
         description = COALESCE($2, description),
         status = COALESCE($3, status),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4 AND user_id = $5
     RETURNING *`,
    [name, description, status, id, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'Project not found');
  }

  return result.rows[0];
}

export async function deleteProject(id: number, userId: number): Promise<void> {
  const result = await query(
    'DELETE FROM projects WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rowCount === 0) {
    throw new AppError(404, 'Project not found');
  }
}
