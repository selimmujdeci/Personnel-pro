import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import {
  createProject,
  getProjectsByUser,
  getProjectById,
  updateProject,
  deleteProject,
} from '../services/projectService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
router.use(authMiddleware);

const createSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
});

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  status: z.enum(['ACTIVE', 'COMPLETED', 'PAUSED']).optional(),
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const { name, description } = createSchema.parse(req.body);
    const project = await createProject(req.user.id, name, description);
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const projects = await getProjectsByUser(req.user.id);
    res.json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const project = await getProjectById(parseInt(req.params.id), req.user.id);
    res.json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    const updates = updateSchema.parse(req.body);
    const project = await updateProject(parseInt(req.params.id), req.user.id, updates);
    res.json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new AppError(401, 'Unauthorized');
    await deleteProject(parseInt(req.params.id), req.user.id);
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
