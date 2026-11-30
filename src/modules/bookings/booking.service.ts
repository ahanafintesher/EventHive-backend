
import pool from "../../config/db";
import type { ICreateBooking } from "./booking.interface";

// Create Booking
const createBookingIntoDB = async (payload: ICreateBooking) => {
  const { event_id, attendee_id, tickets_booked } = payload;

  // Validate tickets
  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    const error: any = new Error(
      "Tickets booked must be a positive integer",
    );
    error.statusCode = 400;
    throw error;
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the event
    const eventResult = await client.query(
      `
        SELECT *
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      const error: any = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    // Prevent organizer from booking own event
    if (Number(event.organizer_id) === Number(attendee_id)) {
      const error: any = new Error(
        "Organizers cannot book their own events",
      );
      error.statusCode = 403;
      throw error;
    }

    // Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      const error: any = new Error(
        "Cannot book an event that has already passed",
      );
      error.statusCode = 400;
      throw error;
    }

    // Check available seats
    if (event.available_seats < tickets_booked) {
      const error: any = new Error("Insufficient available seats");
      error.statusCode = 400;
      throw error;
    }

    // Decrease available seats
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats - $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `,
      [tickets_booked, event_id],
    );

    // Insert booking
    const bookingResult = await client.query(
      `
        INSERT INTO bookings (
          event_id,
          attendee_id,
          tickets_booked,
          total_price,
          status
        )
        SELECT id, $2, $3, price * ($3::integer), 'confirmed'
        FROM events
        WHERE id = $1
        RETURNING *
      `,
      [event_id, attendee_id, tickets_booked],
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Get User Bookings
const getUserBookingsFromDB = async (attendee_id: number) => {
  const result = await pool.query(
    `
      SELECT
        bookings.id,
        json_build_object(
          'id', events.id,
          'title', events.title,
          'date', events.date,
          'location', events.location
        ) AS event,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at
      FROM bookings
      JOIN events ON bookings.event_id = events.id
      WHERE bookings.attendee_id = $1
      ORDER BY bookings.created_at DESC
    `,
    [attendee_id],
  );

  return result.rows;
};

// Cancel Booking
const cancelBookingFromDB = async (id: number, attendee_id: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock booking
    const bookingResult = await client.query(
      `
        SELECT *
        FROM bookings
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      const error: any = new Error("Booking not found");
      error.statusCode = 404;
      throw error;
    }

    // Check booking owner
    if (Number(booking.attendee_id) !== Number(attendee_id)) {
      const error: any = new Error(
        "You are not authorized to cancel this booking",
      );
      error.statusCode = 403;
      throw error;
    }

    // Check booking status
    if (booking.status === "cancelled") {
      const error: any = new Error("Booking is already cancelled");
      error.statusCode = 409;
      throw error;
    }

    // Find and lock event
    const eventResult = await client.query(
      `
        SELECT *
        FROM events
        WHERE id = $1
        FOR UPDATE
      `,
      [booking.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      const error: any = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    // Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      const error: any = new Error(
        "Cannot cancel booking after event has started",
      );
      error.statusCode = 400;
      throw error;
    }

    // Update booking status
    const updatedBooking = await client.query(
      `
        UPDATE bookings
        SET status = 'cancelled',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING *
      `,
      [id],
    );

    // Restore available seats
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats + $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return updatedBooking.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export {
  createBookingIntoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB,
};
