import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import { recordAttendance, getAttendanceByPersonnelAndMonth, deleteAttendance } from '../services/attendanceService.js';
import { calculateSalary } from '../services/salaryService.js';
import { AppError } from '../middleware/errorHandler.js';
import { AttendanceType } from '../types/index.js';

const router = Router();
router.use(authMiddleware);

const recordSchema = z.object({
  personnelId: z.number(),
  attendanceDate: z.string().transform((v) => new Date(v)),
  attendanceType: z.enum(['FULL', 'HALF', 'DOUBLE', 'OVERTIME', 'OFF']),
  overtimeHours: z.number().optional().default(0),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const { personnelId, attendanceDate, attendanceType, overtimeHours } = recordSchema.parse(req.body);

    const attendance = await recordAttendance(
      personnelId,
      attendanceDate,
      attendanceType as AttendanceType,
      overtimeHours
    );

    // Trigger salary calculation
    const month = new Date(attendanceDate.getFullYear(), attendanceDate.getMonth(), 1);
    await calculateSalary(personnelId, month, req.user.id);

    res.status(201).json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
});

router.get('/:personnelId/:month', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const month = new Date(req.params.month);
    const attendance = await getAttendanceByPersonnelAndMonth(parseInt(req.params.personnelId), month);
    res.json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    await deleteAttendance(parseInt(req.params.id));
    res.json({ success: true, message: 'Attendance deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
