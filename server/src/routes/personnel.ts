import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import {
  createPersonnel,
  getPersonnelByUserId,
  getPersonnelById,
  updatePersonnel,
  deletePersonnel,
} from '../services/personnelService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
router.use(authMiddleware);

const createSchema = z.object({
  name: z.string().min(2),
  position: z.string().min(2),
  monthlySalary: z.number().positive(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  position: z.string().min(2).optional(),
  monthly_salary: z.number().positive().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  is_active: z.boolean().optional(),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const { name, position, monthlySalary, phone, email } = createSchema.parse(req.body);
    const personnel = await createPersonnel(req.user.id, name, position, monthlySalary, phone, email);
    res.status(201).json({ success: true, data: personnel });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const personnel = await getPersonnelByUserId(req.user.id);
    res.json({ success: true, data: personnel });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const personnel = await getPersonnelById(parseInt(req.params.id), req.user.id);
    res.json({ success: true, data: personnel });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const updates = updateSchema.parse(req.body);
    const personnel = await updatePersonnel(parseInt(req.params.id), req.user.id, updates);
    res.json({ success: true, data: personnel });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    await deletePersonnel(parseInt(req.params.id), req.user.id);
    res.json({ success: true, message: 'Personnel deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
