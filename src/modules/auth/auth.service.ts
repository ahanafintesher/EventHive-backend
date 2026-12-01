
import pool from "../../config/db";
import bcrypt from "bcrypt";
import type { ICreateUser, IUser } from "./user.interface";
import generateToken from "../../utils/jwt";

// Signup
const signupUserIntoDB = async (payload: ICreateUser) => {
  const { name, email, password, role } = payload;

  // Check Duplicate Email
  const existingUser = await pool.query(
    `
      SELECT id FROM users WHERE email = $1
    `,
    [email],
  );

  if (existingUser.rows.length > 0) {
    const error: any = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  // Hash Password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Insert New User
  const result = await pool.query(
    `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashedPassword, role ?? "attendee"],
  );

  return result.rows[0];
};

// Login

const loginUserFromDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;

  const result = await pool.query(
    `
      SELECT * FROM users WHERE email = $1
    `,
    [email],
  );

  const user = result.rows[0] as IUser | undefined;

  if (!user) {
    const error: any = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Compare Password
  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    const error: any = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Generate Access Token
  const accessToken = generateToken({
    id: user.id,
    role: user.role,
  });

  // Select Required User Information
  const userWithoutPassword = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return {
    token: accessToken,
    user: userWithoutPassword,
  };
};

export { signupUserIntoDB, loginUserFromDB };
