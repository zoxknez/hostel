import { Resend } from 'resend';
import type { BookingEmailPayload } from './types';

const safe = (value: string) => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c] ?? c);

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendBookingConfirmationEmail(booking: BookingEmailPayload) {
  if (!resend) {
    console.log('Skipping booking confirmation email: RESEND_API_KEY is not configured.');
    return;
  }

  const isStaff = booking.isStaffNotification;

  try {
    const { error } = await resend.emails.send({
      from: 'Hostel Downtown Inn <bookings@hosteldowntowninn.com>', // Replace with verified domain
      to: [booking.guestEmail],
      subject: isStaff
        ? `NEW BOOKING RECEIVED: ${booking.bookingNumber}`
        : `Booking request received: ${booking.bookingNumber}`,
      html: `
        <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: auto;">
          <h1 style="color: #00f5ff; background: #050816; padding: 20px; text-align: center; border-radius: 10px;">Hostel Downtown Inn</h1>
          <p>Hi ${isStaff ? 'Admin' : safe(booking.guestName)},</p>
          <p>${isStaff ? 'A new booking has been received.' : 'Thank you for choosing Hostel Downtown Inn! We received your request. It is not confirmed yet.'}</p>
          
          <div style="background: #f4f4f4; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>Booking Reference: ${booking.bookingNumber}</h3>
            <p><strong>Room:</strong> ${booking.room ? (typeof booking.room === 'string' ? safe(booking.room) : safe(booking.room.name)) : 'Accommodation'}</p>
            <p><strong>Check-In:</strong> ${new Date(booking.checkIn).toLocaleDateString()}</p>
            <p><strong>Check-Out:</strong> ${new Date(booking.checkOut).toLocaleDateString()}</p>
            <p><strong>Total Price:</strong> €${booking.totalPrice.toFixed(2)}</p>
          </div>
          
          <p>We look forward to seeing you soon!</p>
          <p>Best regards,<br/>The Hostel Downtown Inn Team</p>
        </div>
      `,
    });

    if (error) console.error('Booking receipt was not delivered.');
  } catch {
    console.error('Booking receipt was not delivered.');
  }
}
