import express from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.route";

const app = express();

app.use(cors());
app.use(express.json());

// Auth Routes
app.use("/api/v1/auth", authRouter);

app.get("/", (req, res) => {
  res.send("EventHive API is running!");
});

export default app;