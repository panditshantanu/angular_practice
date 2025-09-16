export interface Director {
  id: number;
  name: string;
  role: string;
  tenure: number; // years
  age: number;
  independence: boolean;
  committees: string[];
  bio: string;
  company: string;
  compensation: Compensation;
}

export interface Compensation {
  total: number;
  salary: number;
  bonus: number;
  stockAwards: number;
  options: number;
  perks: number;
  history: { year: number; total: number }[];
}
