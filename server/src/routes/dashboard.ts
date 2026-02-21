import { Router, Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getActivePersonnelCount } from '../services/personnelService.js';
import { getTotalSalaryForMonth } from '../services/salaryService.js';
import { getCashBalance } from '../services/cashService.js';
import { query } from '../db/pool.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
router.use(authMiddleware);

router.get('/metrics', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');

    const month = req.query.month ? new Date(req.query.month as string) : new Date();

    // Get total personnel
    const personnelResult = await query('SELECT COUNT(*) as count FROM personnel WHERE user_id = $1', [req.user.id]);
    const totalPersonnel = parseInt(personnelResult.rows[0].count);

    // Get active personnel
    const activePersonnel = await getActivePersonnelCount(req.user.id);

    // Get total salary for month
    const totalSalary = await getTotalSalaryForMonth(req.user.id, month);

    // Get cash balance
    const cashBalance = await getCashBalance(req.user.id);

    // Get total paid (salary payments)
    const paidResult = await query(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM cash_transactions
       WHERE user_id = $1 AND transaction_type = 'EXPENSE' AND description LIKE '%salary%'`,
      [req.user.id]
    );
    const totalPaid = parseFloat(paidResult.rows[0].total);

    res.json({
      success: true,
      data: {
        totalPersonnel,
        activePersonnel,
        totalSalary: parseFloat(totalSalary.toString()),
        totalPaid,
        cashBalance,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
