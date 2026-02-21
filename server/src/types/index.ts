export interface User {
  id: number;
  email: string;
  full_name: string;
  is_premium: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Personnel {
  id: number;
  user_id: number;
  name: string;
  position: string;
  phone?: string;
  email?: string;
  monthly_salary: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export enum AttendanceType {
  FULL = 'FULL',
  HALF = 'HALF',
  DOUBLE = 'DOUBLE',
  OVERTIME = 'OVERTIME',
  OFF = 'OFF',
}

export interface Attendance {
  id: number;
  personnel_id: number;
  attendance_date: Date;
  attendance_type: AttendanceType;
  overtime_hours: number;
  created_at: Date;
  updated_at: Date;
}

export interface SalaryCalculation {
  id: number;
  personnel_id: number;
  calculation_month: Date;
  daily_salary: number;
  total_earned: number;
  created_at: Date;
}

export interface Project {
  id: number;
  user_id: number;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED';
  created_at: Date;
  updated_at: Date;
}

export interface CashTransaction {
  id: number;
  user_id: number;
  transaction_type: 'INCOME' | 'EXPENSE';
  amount: number;
  description?: string;
  transaction_date: Date;
  created_at: Date;
}

export interface AuthPayload {
  id: number;
  email: string;
  is_premium: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
