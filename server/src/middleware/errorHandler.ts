import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error('Error:', err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }

  if (err instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON',
    });
  }

  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
}
