
import { pool } from "../../config/db";
import type { Role } from "../../types";
import type { PublicUser, UserRow } from "./auth.interface";

const findByEmail = async (email: string) => {
  const result = await pool.query(
    `SELECT  name, email, password, role
     FROM users WHERE email = $1`,
    [email],
  );
  return result.rows[0] ?? null;
};

const create = async ( data: { name: string; email: string; password: string; role: Role }
) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [data.name, data.email, data.password, data.role],
  );
  return result.rows[0]!;
};

export const authRepository = { findByEmail, create };
