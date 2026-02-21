import { query } from '../db/pool.js';
import { Attendance, AttendanceType } from '../types/index.js';
import { AppError } from '../middleware/errorHandler.js';

export async function recordAttendance(
  personnelId: number,
  attendanceDate: Date,
  attendanceType: AttendanceType,
  overtimeHours: number = 0
): Promise<Attendance> {
  const result = await query(
    `INSERT INTO attendance (personnel_id, attendance_date, attendance_type, overtime_hours)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (personnel_id, attendance_date) 
     DO UPDATE SET attendance_type = $3, overtime_hours = $4, updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [personnelId, attendanceDate, attendanceType, overtimeHours]
  );
  return result.rows[0];
}

export async function getAttendanceByPersonnelAndMonth(
  personnelId: number,
  month: Date
): Promise<Attendance[]> {
  const startDate = new Date(month.getFullYear(), month.getMonth(), 1);
  const endDate = new Date(month.getFullYear(), month.getMonth() + 1, 0);

  const result = await query(
    `SELECT * FROM attendance 
     WHERE personnel_id = $1 AND attendance_date BETWEEN $2 AND $3
     ORDER BY attendance_date ASC`,
    [personnelId, startDate, endDate]
  );
  return result.rows;
}

export async function getAttendanceById(id: number): Promise<Attendance> {
  const result = await query('SELECT * FROM attendance WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    throw new AppError(404, 'Attendance record not found');
  }

  return result.rows[0];
}

export async function deleteAttendance(id: number): Promise<void> {
  const result = await query('DELETE FROM attendance WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    throw new AppError(404, 'Attendance record not found');
  }
}

export async function calculateMonthlyAttendance(personnelId: number, month: Date) {
  const attendance = await getAttendanceByPersonnelAndMonth(personnelId, month);

  let totalDays = 0;
  let overtimeHours = 0;

  attendance.forEach((record) => {
    switch (record.attendance_type) {
      case AttendanceType.FULL:
        totalDays += 1;
        break;
      case AttendanceType.HALF:
        totalDays += 0.5;
        break;
      case AttendanceType.DOUBLE:
        totalDays += 2;
        break;
      case AttendanceType.OVERTIME:
        overtimeHours += record.overtime_hours;
        break;
      case AttendanceType.OFF:
        break;
    }
  });

  return { totalDays, overtimeHours };
}
