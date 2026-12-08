'use client';

import type { ApiRoom, PublicSettings } from '@/lib/types';
import { differenceInDays, format } from 'date-fns';
import { BedDouble, CalendarRange, Receipt, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useBooking } from '@/lib/context/BookingContext';

export default function BookingSummary() {
    const { checkIn, checkOut, roomId, guestName, guestEmail, numberOfGuests, specialRequests } = useBooking();
    const [room, setRoom] = useState<ApiRoom | null>(null);
    const [settings, setSettings] = useState<Pick<PublicSettings, 'cityTax' | 'currency'> | null>(null);

    useEffect(() => {
        let active = true;

        async function loadSummaryData() {
            try {
                const requests: Promise<void>[] = [];

                requests.push((async () => {
                    const res = await fetch('/api/settings');
                    if (!res.ok) {
                        throw new Error('Failed to load settings');
                    }

                    const data = (await res.json()) as PublicSettings;
                    if (active) {
                        setSettings({ cityTax: data.cityTax, currency: data.currency });
                    }
                })());

                if (roomId) {
                    requests.push((async () => {
                        const res = await fetch('/api/rooms');
                        if (!res.ok) {
                            throw new Error('Failed to load rooms');
                        }

                        const rooms = (await res.json()) as ApiRoom[];
                        const selectedRoom = rooms.find((item) => item.id === roomId) ?? null;

                        if (active) {
                            setRoom(selectedRoom);
                        }
                    })());
                } else if (active) {
                    setRoom(null);
                }

                await Promise.all(requests);
            } catch (error) {
                console.error('Failed to load booking summary data:', error);
            }
        }

        void loadSummaryData();

        return () => {
            active = false;
        };
    }, [roomId]);

    const selectedRoom = roomId ? room : null;
    const nights = checkIn && checkOut ? differenceInDays(checkOut, checkIn) : 0;
    const total = selectedRoom ? nights * selectedRoom.pricePerNight : 0;
    const currency = settings?.currency || 'EUR';
    const cityTaxTotal = nights * (settings?.cityTax ?? 1.35);

    return (
        <div className="overflow-hidden rounded-lg border border-[var(--inn-line)] inn-paper p-5 shadow-none md:p-6">
            <div className="flex items-center gap-2 rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-3.5 py-2 w-fit">
                <Receipt size={14} className="text-[var(--ink-blue)]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-blue)]">
                    Booking Summary
                </span>
            </div>

            <div className="mt-6 space-y-5">
                <div className="rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                    <div className="flex items-center gap-2">
                        <CalendarRange size={16} className="text-[var(--ink-blue)]" />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--inn-muted)]">
                            Duration
                        </span>
                    </div>
                    {checkIn && checkOut ? (
                        <div className="mt-3 flex items-center justify-between gap-4 text-sm">
                            <span className="text-[var(--inn-ink)]">
                                {format(checkIn, 'MMM d')} - {format(checkOut, 'MMM d')}
                            </span>
                            <span className="rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-blue)]">
                                {nights} {nights === 1 ? 'night' : 'nights'}
                            </span>
                        </div>
                    ) : (
                        <p className="mt-3 text-sm italic text-[var(--inn-muted)]">No dates selected</p>
                    )}
                </div>

                <div className="rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                    <div className="flex items-center gap-2">
                        <BedDouble size={16} className="text-[var(--ink-blue)]" />
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--inn-muted)]">
                            Room
                        </span>
                    </div>
                    {selectedRoom ? (
                        <div className="mt-3">
                            <p className="font-semibold text-[var(--inn-ink)]">{selectedRoom.name}</p>
                            <p className="mt-1 text-sm text-[var(--inn-muted)]">{currency} {selectedRoom.pricePerNight} per night</p>
                        </div>
                    ) : (
                        <p className="mt-3 text-sm italic text-[var(--inn-muted)]">No room selected</p>
                    )}
                </div>

                {guestName && (
                    <div className="rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                        <div className="flex items-center gap-2">
                            <UserRound size={16} className="text-[var(--ink-blue)]" />
                            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--inn-muted)]">
                                Guest
                            </span>
                        </div>
                        <div className="mt-3 space-y-1 text-sm text-[var(--inn-muted)]">
                            <p className="font-semibold text-[var(--inn-ink)]">{guestName}</p>
                            <p className="break-all">{guestEmail}</p>
                            <p>{numberOfGuests} {numberOfGuests === 1 ? 'guest' : 'guests'}</p>
                        </div>
                    </div>
                )}

                {specialRequests && (
                    <div className="rounded-md border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--inn-muted)]">
                            Requests
                        </span>
                        <p className="mt-3 text-sm italic leading-6 text-[var(--inn-muted)]">{specialRequests}</p>
                    </div>
                )}

                <div className="rounded-[1.5rem] border border-[var(--inn-line)] bg-[var(--inn-mist)] p-4">
                    <div className="flex items-center justify-between text-sm text-[var(--inn-muted)]">
                        <span>Accommodation</span>
                        <span className="font-medium text-[var(--inn-ink)]">{currency} {total.toFixed(2)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm text-[var(--inn-muted)]">
                        <span>City Tax (estimated)</span>
                        <span className="font-medium text-[var(--inn-ink)]">{currency} {cityTaxTotal.toFixed(2)}</span>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[var(--inn-line)] pt-4">
                        <span className="font-semibold text-[var(--inn-ink)]">Total</span>
                        <span className="text-2xl font-black text-[var(--ink-blue)]">
                            {currency} {(total + cityTaxTotal).toFixed(2)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
