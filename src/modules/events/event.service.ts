import pool from "../../config/db";
import type { ICreateEvent, IUpdateEvent } from "./event.interface";

// create event
const createEventIntoDB = async (payload: ICreateEvent) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  const result = await pool.query(
    `
    INSERT INTO events (
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id)

    
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizer_id,
    ],
  );
  return result.rows[0];
};

// get all events

const getAllEventsFromDB = async () => {
  const result = await pool.query(
    `
    SELECT * FROM events
    ORDER BY created_at DESC
    
    `,
  );
  return result.rows;
};

// get single events

// Get Single Event
const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        events.*,
        users.name AS organizer_name,
        users.email AS organizer_email
      FROM events
      JOIN users ON events.organizer_id = users.id
      WHERE events.id = $1
    `,
    [id],
  );

  return result.rows[0];
};

// Update Event
const updateEventIntoDB = async (id: number, payload: IUpdateEvent) => {
  const fields = Object.keys(payload);

  if (fields.length === 0) {
    throw new Error("At least one field is required to update");
  }

  const values: unknown[] = [];
  const setParts: string[] = [];

  fields.forEach((field, index) => {
    values.push(payload[field as keyof IUpdateEvent]);
    setParts.push(`${field} = $${index + 1}`);
  });

  // Seat Adjustment
  if (payload.total_seats !== undefined) {
    const bookingResult = await pool.query(
      `
        SELECT COALESCE(SUM(tickets_booked), 0) AS sold
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
      `,
      [id],
    );

    const sold = Number(bookingResult.rows[0].sold);

    const availableSeats = payload.total_seats - sold;

    if (availableSeats < 0) {
      throw new Error("Total seats cannot be less than confirmed tickets sold");
    }

    values.push(availableSeats);
    setParts.push(`available_seats = $${values.length}`);
  }

  values.push(id);

  const result = await pool.query(
    `
      UPDATE events
      SET ${setParts.join(", ")},
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $${values.length}
      RETURNING *
    `,
    values,
  );

  return result.rows[0];
};

// Delete Event
const deleteEventFromDB = async (id: number) => {
  // Check confirmed bookings
  const bookingResult = await pool.query(
    `
      SELECT id
      FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
      LIMIT 1
    `,
    [id],
  );

  if (bookingResult.rows.length > 0) {
    throw new Error("Cannot delete event with confirmed bookings");
  }

  // Delete Event
  const result = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
      RETURNING *
    `,
    [id],
  );

  return result.rows[0];
};

export {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB
};
