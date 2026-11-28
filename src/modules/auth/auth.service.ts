// signup

import pool from "../../config/db";
import type { ICreateUser, IUser } from "../users/user.interface";
import bcrypt from "bcrypt";

const signupUserIntoDB = async (payload: ICreateUser) => {
  const { name, email, password, role } = payload;

  //   checking for duplicate email

  const existingUser = await pool.query(
    `
        SELECT id FROM users WHERE email = $1
        `,
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new Error("Email already exists");
  }

  //   hash password

  const hashedPassword = await bcrypt.hash(password, 10);

  //   insert new user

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

// login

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
    throw new Error("Invalid email or password");
  }

  //   compare password

  const isPasswordMatched = await bcrypt.compare(password, user.password);

  if (!isPasswordMatched) {
    throw new Error("Invalid email or password");
  }

  const { password: savedPassword, ...userWithoutPassword } = user;

  return userWithoutPassword;
};

export { signupUserIntoDB, loginUserFromDB };
