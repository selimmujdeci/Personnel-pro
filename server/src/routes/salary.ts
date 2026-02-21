import { Router, Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  calculateSalary,
  getSalaryByPersonnelAndMonth,
  getSalaryHistoryByPersonnel,
  getTotalSalaryForMonth,
} from '../services/salaryService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
router.use(authMiddleware);

router.post('/calculate/:personnelId/:month', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const month = new Date(req.params.month);
    const salary = await calculateSalary(parseInt(req.params.personnelId), month, req.user.id);
    res.json({ success: true, data: salary });
  } catch (error) {
    next(error);
  }
});

router.get('/:personnelId/:month', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const month = new Date(req.params.month);
    const salary = await getSalaryByPersonnelAndMonth(parseInt(req.params.personnelId), month);
    res.json({ success: true, data: salary });
  } catch (error) {
    next(error);
  }
});

router.get('/history/:personnelId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const history = await getSalaryHistoryByPersonnel(parseInt(req.params.personnelId));
    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
});

router.get('/monthly-total/:month', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const month = new Date(req.params.month);
    const total = await getTotalSalaryForMonth(req.user.id, month);
    res.json({ success: true, data: { total } });
  } catch (error) {
    next(error);
  }
});

export default router;
