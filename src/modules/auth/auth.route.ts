import { Router } from "express";
import { loginUser, signupUser } from "./auth.controller";

const router = Router();

// signup route

router.post("/signup", signupUser);

// login route

router.post("/login", loginUser);

export const authRouter = router;
