import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  getUserBookings,
} from "./booking.controller";
import auth from "../../middlewares/auth.middleware";

const router = Router();

// create booking route

router.post("/", auth("attendee", "organizer"), createBooking);

// get user bookings
router.get("/", auth("attendee", "organizer"), getUserBookings);

// cancel bookings route

router.patch("/:id/cancel", auth("attendee", "organizer"), cancelBooking);

export const bookingRouter = router;
