import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import {
  addTransaction,
  getTransactionsByUser,
  getTransactionsByMonth,
  deleteTransaction,
  getCashBalance,
} from '../services/cashService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
router.use(authMiddleware);

const transactionSchema = z.object({
  transactionType: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive(),
  description: z.string().optional(),
  transactionDate: z.string().transform((v) => new Date(v)).optional(),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const { transactionType, amount, description, transactionDate } = transactionSchema.parse(req.body);
    const transaction = await addTransaction(req.user.id, transactionType, amount, description, transactionDate);
    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const transactions = await getTransactionsByUser(req.user.id);
    res.json({ success: true, data: transactions });
  } catch (error) {
    next(error);
  }
});

router.get('/month/:month', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const month = new Date(req.params.month);
    const transactions = await getTransactionsByMonth(req.user.id, month);
    res.json({ success: true, data: transactions });
  } catch (error) {
    next(error);
  }
});

router.get('/balance', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const balance = await getCashBalance(req.user.id);
    res.json({ success: true, data: balance });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    await deleteTransaction(parseInt(req.params.id), req.user.id);
    res.json({ success: true, message: 'Transaction deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
