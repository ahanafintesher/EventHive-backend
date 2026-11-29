import type { UserRole } from "../../types";
export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface ICreateUser {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}