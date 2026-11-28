
import jwt from "jsonwebtoken";
import { AppError } from "../../utils/AppError";
import { authRepository } from "./auth.repository";
import bcrypt from "bcryptjs";
import config from "../../config/env";
import type { LoginInput, SignupInput } from "./auth.interface";

const SALT_ROUNDS = 10; 

const signupIntoDB = async (payload: SignupInput) => {
  const existing = await authRepository.findByEmail(payload.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

  return authRepository.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: payload.role,
  });
};

const loginFromDB = async (payload: LoginInput) => {
  const user = await authRepository.findByEmail(payload.email);
  const passwordMatched = user
    ? await bcrypt.compare(payload.password, user.password)
    : false;

  
  if (!user || !passwordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.jwt_secret, {
    expiresIn: "7d"
  });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const authService = { signupIntoDB, loginFromDB };
