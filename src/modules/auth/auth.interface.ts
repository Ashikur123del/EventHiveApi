
import type { Role } from "../../types";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export type PublicUser = Omit<UserRow, "password">;

export type SignupInput = {
 name: string;
 email: string;
 password: string;
 role: "attendee" | "organizer";
}

export type LoginInput = {
 email: string;
 password: string;
}