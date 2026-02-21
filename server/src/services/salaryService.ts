import { query } from '../db/pool.js';
import { SalaryCalculation } from '../types/index.js';
import { calculateMonthlyAttendance } from './attendanceService.js';
import { getPersonnelById } from './personnelService.js';

export async function calculateSalary(personnelId: number, month: Date, userId: number): Promise<SalaryCalculation> {
  // Verify personnel belongs to user
  await getPersonnelById(personnelId, userId);

  // Get personnel salary
  const personnelResult = await query('SELECT monthly_salary FROM personnel WHERE id = $1', [personnelId]);
  const monthlySalary = personnelResult.rows[0].monthly_salary;

  // Calculate daily salary
  const dailySalary = monthlySalary / 30;

  // Get attendance data
  const { totalDays, overtimeHours } = await calculateMonthlyAttendance(personnelId, month);

  // Calculate total earned
  const baseEarned = dailySalary * totalDays;
  const overtimeEarned = (dailySalary / 8) * overtimeHours;
  const totalEarned = baseEarned + overtimeEarned;

  // Save or update calculation
  const result = await query(
    `INSERT INTO salary_calculations (personnel_id, calculation_month, daily_salary, total_earned)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (personnel_id, calculation_month)
     DO UPDATE SET daily_salary = $3, total_earned = $4
     RETURNING *`,
    [personnelId, month, dailySalary, totalEarned]
  );

  return result.rows[0];
}

export async function getSalaryByPersonnelAndMonth(
  personnelId: number,
  month: Date
): Promise<SalaryCalculation | null> {
  const result = await query(
    'SELECT * FROM salary_calculations WHERE personnel_id = $1 AND calculation_month = $2',
    [personnelId, month]
  );

  return result.rows.length > 0 ? result.rows[0] : null;
}

export async function getSalaryHistoryByPersonnel(personnelId: number): Promise<SalaryCalculation[]> {
  const result = await query(
    'SELECT * FROM salary_calculations WHERE personnel_id = $1 ORDER BY calculation_month DESC',
    [personnelId]
  );
  return result.rows;
}

export async function getTotalSalaryForMonth(userId: number, month: Date): Promise<number> {
  const result = await query(
    `SELECT COALESCE(SUM(sc.total_earned), 0) as total
     FROM salary_calculations sc
     JOIN personnel p ON sc.personnel_id = p.id
     WHERE p.user_id = $1 AND sc.calculation_month = $2`,
    [userId, month]
  );
  return parseFloat(result.rows[0].total);
}
