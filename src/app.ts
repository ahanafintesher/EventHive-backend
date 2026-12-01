import express from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/events/event.route";
import { bookingRouter } from "./modules/bookings/booking.route";
import globalErrorHandler from "./middlewares/error.middleware";
const app = express();

app.use(cors());
app.use(express.json());

// Auth Routes
app.use("/api/v1/auth", authRouter);

// event routes
app.use("/api/v1/events", eventRouter);

// booking routes
app.use("/api/v1/bookings", bookingRouter);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running successfully",
    data: null,
  });
});
// Global Error Handler
app.use(globalErrorHandler);
export default app;
