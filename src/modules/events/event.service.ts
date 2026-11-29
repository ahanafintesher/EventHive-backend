import pool from "../../config/db";
import type { ICreateEvent } from "./event.interface";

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
    [id]
  );

  return result.rows[0];
};

export { createEventIntoDB, getAllEventsFromDB, getSingleEventFromDB };
