'use client';

import type { BookingConfirmationResponse } from '@/lib/types';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, CircleAlert, Receipt, UserRound } from 'lucide-react';
import { differenceInDays, format, isValid } from 'date-fns';
import { useRouter } from '@/i18n/routing';
import { useLocale } from 'next-intl';
import { designCopy } from '@/lib/hostel-design';
import { useState } from 'react';
import { useBooking } from '@/lib/context/BookingContext';

export default function BookingConfirmation({preview}:{preview:boolean}) {
    const router = useRouter();
    const locale=useLocale();
    const c = designCopy(locale);
    const receipt=({sr:["Zahtev je primljen","Rezervacija još nije potvrđena. Sačuvajte broj zahteva."],de:["Anfrage erhalten","Die Buchung ist noch nicht bestätigt. Bewahren Sie Ihre Referenznummer auf."],ru:["Заявка получена","Бронирование ещё не подтверждено. Сохраните номер заявки."]} as Record<string,[string,string]>)[locale]??["Booking request received","Your booking is not confirmed yet. Keep your request reference."];
    const {
        checkIn,
        checkOut,
        roomId,
        guestName,
        guestEmail,
        guestPhone,
        numberOfGuests,
        specialRequests,
        reset,
    } = useBooking();

    const [demoComplete,setDemoComplete]=useState(false);
    const [loading, setLoading] = useState(false);
    const [complete, setComplete] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [bookingData, setBookingData] = useState<BookingConfirmationResponse | null>(null);

    if (!checkIn || !checkOut) {
        return (
            <div className="rounded-lg border border-[var(--inn-line)] inn-paper p-8 text-center shadow-none">
                <p className="mb-4 text-[var(--inn-muted)]">No booking details found. Please start over.</p>
                <button type="button" onClick={() => router.replace('/book')} className="btn-primary px-8">
                    Start Booking
                </button>
            </div>
        );
    }

    const stayDuration = differenceInDays(checkOut, checkIn);

    const handleConfirm = async () => {
        if (!roomId || !checkIn || !checkOut) {
            setError('Missing required booking information. Please go back and select dates and room.');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const payload = {
                roomId,
                guestName,
                guestEmail,
                guestPhone,
                checkIn: format(checkIn, "yyyy-MM-dd"),
                checkOut: format(checkOut, "yyyy-MM-dd"),
                numberOfGuests: String(numberOfGuests),
                specialRequests,
            };

            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = (await res.json()) as BookingConfirmationResponse | { error?: string } | { demo: true };

            if (!res.ok) {
                throw new Error('error' in data ? data.error || 'Failed to create booking' : 'Failed to create booking');
            }

            if ("demo" in data && data.demo) { setDemoComplete(true); return; }
            setBookingData(data as BookingConfirmationResponse);
            setComplete(true);
        } catch (err) {
            console.error('Booking Error:', err);
            setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (demoComplete) return <div className="inn-demo" role="status">{c.demoDone}</div>;

    if (complete) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="overflow-hidden rounded-lg border border-[var(--inn-line)] inn-paper p-8 text-center shadow-none md:p-10"
            >
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] text-[var(--ink-blue)]">
                    <CheckCircle2 size={40} />
                </div>
                <h2 className="mt-8 text-4xl font-bold text-[var(--inn-ink)]">{receipt[0]}</h2>
                <p className="mx-auto mt-4 max-w-md text-[var(--inn-muted)]">
                    {receipt[1]}
                <span className="font-semibold text-[var(--inn-ink)]"> {guestEmail}</span>.
                </p>

                <div className="mx-auto mt-10 max-w-md rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-5 text-left">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--inn-muted)]">
                        Booking Number
                    </p>
                    <p className="mt-3 font-mono text-2xl font-bold text-[var(--ink-blue)]">{bookingData?.bookingNumber}</p>

                    <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--inn-line)] pt-5">
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--inn-muted)]">
                                Check-In
                            </p>
                            <p className="mt-2 text-sm font-medium text-[var(--inn-ink)]">
                                {isValid(checkIn) ? format(checkIn, 'PPP') : 'Invalid date'}
                            </p>
                        </div>
                        <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--inn-muted)]">
                                Total
                            </p>
                            <p className="mt-2 text-sm font-bold text-[var(--inn-ink)]">
                                {bookingData ? `EUR ${bookingData.grandTotal.toFixed(2)}` : 'Pending'}
                            </p>
                        </div>
                    </div>
                    {bookingData && (
                        <p className="mt-4 text-xs leading-5 text-[var(--inn-muted)]">
                            Includes accommodation, plus EUR {bookingData.cityTaxTotal.toFixed(2)} city tax for this stay.
                        </p>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => {
                        reset();
                        router.push('/');
                    }}
                    className="btn-outline mt-10 px-10 py-3.5"
                >
                    Return Home
                </button>
            </motion.div>
        );
    }

    return (
        <div className="overflow-hidden rounded-lg border border-[var(--inn-line)] inn-paper p-5 shadow-none md:p-6">
            <div className="flex items-center gap-2 rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-3.5 py-2 w-fit">
                <Receipt size={14} className="text-[var(--ink-blue)]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-blue)]">
                    Final Review
                </span>
            </div>

            {error && (
                <div className="mt-6 flex items-start gap-3 rounded-[1.25rem] border border-red-400/20 bg-red-400/10 px-4 py-3.5 text-sm text-red-800">
                    <CircleAlert size={16} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div className="rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--inn-muted)]">
                        Stay Information
                    </p>
                    <div className="mt-4 space-y-3 text-sm text-[var(--inn-muted)]">
                        <p><span className="mr-2 text-[var(--inn-muted)]">Check-In:</span>{isValid(checkIn) ? format(checkIn, 'PPPP') : 'Invalid date'}</p>
                        <p><span className="mr-2 text-[var(--inn-muted)]">Check-Out:</span>{isValid(checkOut) ? format(checkOut, 'PPPP') : 'Invalid date'}</p>
                        <p><span className="mr-2 text-[var(--inn-muted)]">Stay:</span>{stayDuration} {stayDuration === 1 ? 'night' : 'nights'}</p>
                        <p><span className="mr-2 text-[var(--inn-muted)]">Guests:</span>{numberOfGuests}</p>
                    </div>
                </div>

                <div className="rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                    <div className="flex items-center gap-2">
                        <UserRound size={16} className="text-[var(--ink-blue)]" />
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--inn-muted)]">
                            Guest Information
                        </p>
                    </div>
                    <div className="mt-4 space-y-3 text-sm text-[var(--inn-muted)]">
                        <p><span className="mr-2 text-[var(--inn-muted)]">Name:</span>{guestName}</p>
                        <p><span className="mr-2 text-[var(--inn-muted)]">Email:</span>{guestEmail}</p>
                        <p><span className="mr-2 text-[var(--inn-muted)]">Phone:</span>{guestPhone}</p>
                    </div>
                </div>
            </div>

            {specialRequests && (
                <div className="mt-5 rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--inn-muted)]">
                        Special Requests
                    </p>
                    <p className="mt-3 text-sm italic leading-6 text-[var(--inn-muted)]">&quot;{specialRequests}&quot;</p>
                </div>
            )}

            <div className="mt-6 flex flex-col gap-3 border-t border-[var(--inn-line)] pt-6 sm:flex-row">
                <button
                    type="button"
                    disabled={loading}
                    onClick={handleConfirm}
                    className="btn-primary flex-1 justify-center gap-2 py-3.5 text-base"
                >
                    {loading ? 'Processing...' : preview ? c.demoButton : 'Confirm Booking'}
                    {!loading && <ArrowRight size={16} />}
                </button>
            </div>
        </div>
    );
}
