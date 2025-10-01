// Tipos mínimos para evitar anys en los mocks de servicios y DTOs

export interface LoginDto {
  username: string;
  password: string;
}
export interface RefreshDto {
  token: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken?: string;
}

export interface Concept {
  code: number;
  description: string;
}

export interface DailySummaryDTO {
  date: string;
  totalIncomes: number;
  totalExpenses: number;
  balance: number;
  incomes: unknown[];
  expenses: unknown[];
}

export interface MonthlyReportDTO {
  year: number;
  month: number;
  totals: { incomes: number; expenses: number; balance: number };
  days: unknown[];
}
