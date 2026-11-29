export type BookingStatus = "confirmed" | "cancelled";

export interface IBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: number;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ICreateBooking {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
}