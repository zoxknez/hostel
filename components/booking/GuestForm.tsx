'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, ContactRound, MessageSquareMore } from 'lucide-react';
import type { ApiRoom } from '@/lib/types';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useBooking } from '@/lib/context/BookingContext';
import { useEffect, useState } from 'react';

const formSchema = z.object({
    guestName: z.string().min(2, 'Name is required'),
    guestEmail: z.string().email('Invalid email address'),
    guestPhone: z.string().min(6, 'Phone is required'),
    numberOfGuests: z.number().min(1, 'At least 1 guest required'),
    specialRequests: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function GuestForm() {
    const { setGuestDetails, setStep, roomId, ...state } = useBooking();
    const [maxGuests, setMaxGuests] = useState<number | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            guestName: state.guestName || '',
            guestEmail: state.guestEmail || '',
            guestPhone: state.guestPhone || '',
            numberOfGuests: state.numberOfGuests || 1,
            specialRequests: state.specialRequests || '',
        },
    });

    const onSubmit = (data: FormData) => {
        setGuestDetails(data);
        setStep(4);
    };

    useEffect(() => {
        let active = true;

        async function loadSelectedRoom() {
            if (!roomId) {
                if (active) {
                    setMaxGuests(null);
                }
                return;
            }

            try {
                const res = await fetch('/api/rooms');
                if (!res.ok) {
                    throw new Error('Failed to load rooms');
                }

                const rooms = (await res.json()) as ApiRoom[];
                const selectedRoom = rooms.find((room) => room.id === roomId) ?? null;

                if (active) {
                    setMaxGuests(selectedRoom?.capacity ?? null);
                }
            } catch (error) {
                console.error('Failed to load room capacity:', error);
            }
        }

        void loadSelectedRoom();

        return () => {
            active = false;
        };
    }, [roomId]);

    const inputBaseClass =
        'w-full rounded-[1.1rem] border bg-[var(--inn-mist)] px-4 py-3 text-[var(--inn-ink)] outline-none transition-colors placeholder:text-[var(--inn-muted)] focus:border-[var(--inn-line)]';

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="overflow-hidden rounded-lg border border-[var(--inn-line)] inn-paper p-5 shadow-none md:p-6"
        >
            <div className="mb-6 flex items-center gap-2 rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-3.5 py-2 w-fit">
                <ContactRound size={14} className="text-[var(--ink-blue)]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-blue)]">
                    Guest Information
                </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                    <label htmlFor="book-guestName" className="text-sm font-medium text-[var(--inn-muted)]">Full Name</label>
                    <input id="book-guestName"
                        {...register('guestName')}
                        className={`${inputBaseClass} ${errors.guestName ? 'border-red-500/50' : 'border-[var(--inn-line)]'}`}
                        placeholder="John Doe"
                    />
                    {errors.guestName && <p className="text-xs text-red-800">{errors.guestName.message}</p>}
                </div>

                <div className="space-y-2">
                    <label htmlFor="book-guestEmail" className="text-sm font-medium text-[var(--inn-muted)]">Email Address</label>
                    <input id="book-guestEmail"
                        {...register('guestEmail')}
                        className={`${inputBaseClass} ${errors.guestEmail ? 'border-red-500/50' : 'border-[var(--inn-line)]'}`}
                        placeholder="john@example.com"
                    />
                    {errors.guestEmail && <p className="text-xs text-red-800">{errors.guestEmail.message}</p>}
                </div>

                <div className="space-y-2">
                    <label htmlFor="book-guestPhone" className="text-sm font-medium text-[var(--inn-muted)]">Phone Number</label>
                    <input id="book-guestPhone"
                        {...register('guestPhone')}
                        className={`${inputBaseClass} ${errors.guestPhone ? 'border-red-500/50' : 'border-[var(--inn-line)]'}`}
                        placeholder="+381 6..."
                    />
                    {errors.guestPhone && <p className="text-xs text-red-800">{errors.guestPhone.message}</p>}
                </div>

                <div className="space-y-2">
                    <label htmlFor="book-numberOfGuests" className="text-sm font-medium text-[var(--inn-muted)]">Number of Guests</label>
                    <input id="book-numberOfGuests"
                        type="number"
                        {...register('numberOfGuests', { valueAsNumber: true })}
                        min={1}
                        max={maxGuests ?? undefined}
                        className={`${inputBaseClass} ${errors.numberOfGuests ? 'border-red-500/50' : 'border-[var(--inn-line)]'}`}
                    />
                    {errors.numberOfGuests && <p className="text-xs text-red-800">{errors.numberOfGuests.message}</p>}
                    {!errors.numberOfGuests && maxGuests && (
                        <p className="text-xs text-[var(--inn-muted)]">Up to {maxGuests} guest(s) for the selected room.</p>
                    )}
                </div>
            </div>

            <div className="mt-5 space-y-2">
                <div className="flex items-center gap-2">
                    <MessageSquareMore size={14} className="text-[var(--ink-blue)]" />
                    <label htmlFor="book-specialRequests" className="text-sm font-medium text-[var(--inn-muted)]">Special Requests (Optional)</label>
                </div>
                <textarea id="book-specialRequests"
                    {...register('specialRequests')}
                    rows={4}
                    className={`${inputBaseClass} min-h-[120px] resize-y border-[var(--inn-line)]`}
                    placeholder="Early check-in, arrival notes, or anything useful for the stay."
                />
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-[var(--inn-line)] pt-6 md:flex-row md:items-center md:justify-between">
                <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-3 rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-5 py-3 text-sm font-medium text-[var(--inn-muted)] transition-colors hover:text-[var(--inn-ink)]"
                >
                    <ArrowLeft size={15} className="text-[var(--ink-blue)]" />
                    Back to rooms
                </button>
                <button type="submit" className="btn-primary justify-center gap-2 px-8 py-3.5">
                    Review Booking
                    <ArrowRight size={16} />
                </button>
            </div>
        </form>
    );
}
