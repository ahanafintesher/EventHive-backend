import pool from "../../config/db";
import type { ICreateEvent, IUpdateEvent } from "./event.interface";

// Create Event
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
        organizer_id
      )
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


// Get All Events
const getAllEventsFromDB = async (search?: string) => {
  if (search && search.trim()) {
    const result = await pool.query(
      `
        SELECT * FROM events
        WHERE title ILIKE $1
        OR description ILIKE $1
        ORDER BY created_at DESC
      `,
      [`%${search.trim()}%`],
    );

    return result.rows;
  }

  const result = await pool.query(
    `
      SELECT * FROM events
      ORDER BY created_at DESC
    `,
  );

  return result.rows;
};



// get single event
const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        events.id,
        events.title,
        events.description,
        events.category,
        events.date,
        events.location,
        events.total_seats,
        events.available_seats,
        events.price,
        events.organizer_id,
        json_build_object(
          'id', users.id,
          'name', users.name,
          'email', users.email
        ) AS organizer,
        events.created_at,
        events.updated_at
      FROM events
      JOIN users ON events.organizer_id = users.id
      WHERE events.id = $1
    `,
    [id],
  );

  return result.rows[0];
};

// Update Event
const updateEventIntoDB = async (
  id: number,
  organizer_id: number,
  payload: IUpdateEvent,
) => {
  const fields = Object.keys(payload);

  // Check Empty Payload
  if (fields.length === 0) {
    const error: any = new Error("At least one field is required to update");
    error.statusCode = 400;
    throw error;
  }

  // Check Event Exists
  const eventResult = await pool.query(
    `
      SELECT id, organizer_id
      FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (eventResult.rows.length === 0) {
    const error: any = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  // Check Event Ownership
  if (eventResult.rows[0].organizer_id !== organizer_id) {
    const error: any = new Error("You are not the owner of this event");
    error.statusCode = 403;
    throw error;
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
      const error: any = new Error(
        "Total seats cannot be less than confirmed tickets sold",
      );
      error.statusCode = 400;
      throw error;
    }

    values.push(availableSeats);
    setParts.push(`available_seats = $${values.length}`);
  }

  // Add Event ID and Organizer ID
  values.push(id, organizer_id);

  // Update Event
  const result = await pool.query(
    `
      UPDATE events
      SET ${setParts.join(", ")},
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $${values.length - 1}
      AND organizer_id = $${values.length}
      RETURNING *
    `,
    values,
  );

  return result.rows[0];
};

// Delete Event
const deleteEventFromDB = async (id: number, organizer_id: number) => {
  // Check Event Exists
  const eventResult = await pool.query(
    `
      SELECT id, organizer_id
      FROM events
      WHERE id = $1
    `,
    [id],
  );

  if (eventResult.rows.length === 0) {
    const error: any = new Error("Event not found");
    error.statusCode = 404;
    throw error;
  }

  // Check Event Ownership
  if (Number(eventResult.rows[0].organizer_id) !== Number(organizer_id)) {
    const error: any = new Error("You are not the owner of this event");
    error.statusCode = 403;
    throw error;
  }

  // Check Confirmed Bookings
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
    const error: any = new Error("Cannot delete event with confirmed bookings");
    error.statusCode = 400;
    throw error;
  }

  // Delete Event
  const result = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1 AND organizer_id = $2
      RETURNING *
    `,
    [id, organizer_id],
  );

  return result.rows[0];
};

export {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
