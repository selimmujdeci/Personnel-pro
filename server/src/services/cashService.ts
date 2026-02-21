import { query } from '../db/pool.js';
import { CashTransaction } from '../types/index.js';
import { AppError } from '../middleware/errorHandler.js';

export async function addTransaction(
  userId: number,
  transactionType: 'INCOME' | 'EXPENSE',
  amount: number,
  description?: string,
  transactionDate?: Date
): Promise<CashTransaction> {
  const date = transactionDate || new Date();

  const result = await query(
    `INSERT INTO cash_transactions (user_id, transaction_type, amount, description, transaction_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, transactionType, amount, description, date]
  );

  return result.rows[0];
}

export async function getTransactionsByUser(userId: number, limit: number = 100): Promise<CashTransaction[]> {
  const result = await query(
    `SELECT * FROM cash_transactions 
     WHERE user_id = $1 
     ORDER BY transaction_date DESC 
     LIMIT $2`,
    [userId, limit]
  );
  return result.rows;
}

export async function getTransactionsByMonth(userId: number, month: Date): Promise<CashTransaction[]> {
  const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
  const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 0);

  const result = await query(
    `SELECT * FROM cash_transactions 
     WHERE user_id = $1 AND transaction_date BETWEEN $2 AND $3
     ORDER BY transaction_date DESC`,
    [userId, startDate, endDate]
  );
  return result.rows;
}

export async function deleteTransaction(id: number, userId: number): Promise<void> {
  const result = await query(
    'DELETE FROM cash_transactions WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rowCount === 0) {
    throw new AppError(404, 'Transaction not found');
  }
}

export async function getCashBalance(userId: number): Promise<{ income: number; expense: number; balance: number }> {
  const result = await query(
    `SELECT 
       COALESCE(SUM(CASE WHEN transaction_type = 'INCOME' THEN amount ELSE 0 END), 0) as income,
       COALESCE(SUM(CASE WHEN transaction_type = 'EXPENSE' THEN amount ELSE 0 END), 0) as expense
     FROM cash_transactions 
     WHERE user_id = $1`,
    [userId]
  );

  const { income, expense } = result.rows[0];
  return {
    income: parseFloat(income),
    expense: parseFloat(expense),
    balance: parseFloat(income) - parseFloat(expense),
  };
}
