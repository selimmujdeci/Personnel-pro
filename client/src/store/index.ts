import { create } from 'zustand';
import { User, Personnel, Attendance, Project, CashTransaction, DashboardMetrics } from '../types/index';

interface AppStore {
  // Auth
  user: User | null;
  token: string | null;
  setAuth: (user: User | null, token: string | null) => void;
  logout: () => void;

  // Personnel
  personnel: Personnel[];
  setPersonnel: (personnel: Personnel[]) => void;
  addPersonnel: (p: Personnel) => void;
  updatePersonnel: (id: number, p: Partial<Personnel>) => void;
  removePersonnel: (id: number) => void;

  // Attendance
  attendance: Attendance[];
  setAttendance: (attendance: Attendance[]) => void;
  addAttendance: (a: Attendance) => void;
  removeAttendance: (id: number) => void;

  // Projects
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  addProject: (p: Project) => void;
  updateProject: (id: number, p: Partial<Project>) => void;
  removeProject: (id: number) => void;

  // Cash
  transactions: CashTransaction[];
  setTransactions: (transactions: CashTransaction[]) => void;
  addTransaction: (t: CashTransaction) => void;
  removeTransaction: (id: number) => void;

  // Dashboard
  metrics: DashboardMetrics | null;
  setMetrics: (metrics: DashboardMetrics) => void;

  // UI
  loading: boolean;
  setLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
}

export const useStore = create<AppStore>((set) => ({
  user: null,
  token: null,
  setAuth: (user, token) => {
    set({ user, token });
    if (token) localStorage.setItem('token', token);
    if (user) localStorage.setItem('user', JSON.stringify(user));
  },
  logout: () => {
    set({ user: null, token: null, personnel: [], attendance: [], projects: [], transactions: [] });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  personnel: [],
  setPersonnel: (personnel) => set({ personnel }),
  addPersonnel: (p) => set((state) => ({ personnel: [p, ...state.personnel] })),
  updatePersonnel: (id, updates) =>
    set((state) => ({
      personnel: state.personnel.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  removePersonnel: (id) => set((state) => ({ personnel: state.personnel.filter((p) => p.id !== id) })),

  attendance: [],
  setAttendance: (attendance) => set({ attendance }),
  addAttendance: (a) => set((state) => ({ attendance: [a, ...state.attendance] })),
  removeAttendance: (id) => set((state) => ({ attendance: state.attendance.filter((a) => a.id !== id) })),

  projects: [],
  setProjects: (projects) => set({ projects }),
  addProject: (p) => set((state) => ({ projects: [p, ...state.projects] })),
  updateProject: (id, updates) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  removeProject: (id) => set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),

  transactions: [],
  setTransactions: (transactions) => set({ transactions }),
  addTransaction: (t) => set((state) => ({ transactions: [t, ...state.transactions] })),
  removeTransaction: (id) => set((state) => ({ transactions: state.transactions.filter((t) => t.id !== id) })),

  metrics: null,
  setMetrics: (metrics) => set({ metrics }),

  loading: false,
  setLoading: (loading) => set({ loading }),
  error: null,
  setError: (error) => set({ error }),
}));
