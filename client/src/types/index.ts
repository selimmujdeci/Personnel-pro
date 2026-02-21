export interface User {
  id: number;
  email: string;
  full_name: string;
  is_premium: boolean;
  created_at: string;
  updated_at: string;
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
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: number;
  personnel_id: number;
  attendance_date: string;
  attendance_type: 'FULL' | 'HALF' | 'DOUBLE' | 'OVERTIME' | 'OFF';
  overtime_hours: number;
  created_at: string;
  updated_at: string;
}

export interface SalaryCalculation {
  id: number;
  personnel_id: number;
  calculation_month: string;
  daily_salary: number;
  total_earned: number;
  created_at: string;
}

export interface Project {
  id: number;
  user_id: number;
  name: string;
  description?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED';
  created_at: string;
  updated_at: string;
}

export interface CashTransaction {
  id: number;
  user_id: number;
  transaction_type: 'INCOME' | 'EXPENSE';
  amount: number;
  description?: string;
  transaction_date: string;
  created_at: string;
}

export interface CashBalance {
  income: number;
  expense: number;
  balance: number;
}

export interface DashboardMetrics {
  totalPersonnel: number;
  activePersonnel: number;
  totalSalary: number;
  totalPaid: number;
  cashBalance: CashBalance;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
