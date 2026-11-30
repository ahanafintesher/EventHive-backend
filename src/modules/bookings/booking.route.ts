import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  getUserBookings,
} from "./booking.controller";
import auth from "../../middlewares/auth.middleware";
import { USER_ROLE } from "../../types";

const router = Router();

// create booking route

router.post("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), createBooking);

// get user bookings
router.get("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), getUserBookings);

// cancel bookings route

router.patch("/:id/cancel", auth(USER_ROLE.attendee, USER_ROLE.organizer), cancelBooking);

export const bookingRouter = router;
