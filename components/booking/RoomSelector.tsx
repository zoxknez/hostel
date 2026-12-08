'use client';

import type { ApiRoom } from '@/lib/types';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BedDouble, CheckCircle2, Users } from 'lucide-react';
import { format } from 'date-fns';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useBooking } from '@/lib/context/BookingContext';

type RoomAvailability = {
    available: boolean;
    reason?: string;
};

export default function RoomSelector() {
    const { checkIn, checkOut, roomId, setRoomId, setStep } = useBooking();
    const [rooms, setRooms] = useState<ApiRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [availabilityByRoomId, setAvailabilityByRoomId] = useState<Record<string, RoomAvailability>>({});
    const hasAvailableRooms = rooms.some((room) => availabilityByRoomId[room.id]?.available);

    useEffect(() => {
        const controller = new AbortController();
        async function fetchRooms() {
            if (!checkIn || !checkOut) {
                return;
            }

            try {
                setLoading(true);
                setError(null);
                const res = await fetch('/api/rooms', { signal: controller.signal });
                if (!res.ok) {
                    throw new Error('Failed to load rooms');
                }

                const data = (await res.json()) as ApiRoom[];
                const startDate = format(checkIn, 'yyyy-MM-dd');
                const endDate = format(checkOut, 'yyyy-MM-dd');
                const availabilityEntries = await Promise.all(
                    data.map(async (room) => {
                        const availabilityRes = await fetch(
                            `/api/rooms/${room.id}/availability?startDate=${startDate}&endDate=${endDate}`, { signal: controller.signal }
                        );

                        if (!availabilityRes.ok) {
                            return [room.id, { available: false, reason: 'Availability could not be checked.' }] as const;
                        }

                        const availability = (await availabilityRes.json()) as RoomAvailability;
                        return [room.id, availability] as const;
                    })
                );

                if (controller.signal.aborted) return;
                const availabilityMap = Object.fromEntries(availabilityEntries);
                setRooms(data);
                setAvailabilityByRoomId(availabilityMap);

            } catch (error) {
                if (controller.signal.aborted) return;
                console.error('Error loading rooms:', error);
                setError('Available rooms could not be loaded right now. Please try again.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        void fetchRooms();
        return () => controller.abort();
    }, [checkIn, checkOut]);

    useEffect(() => {
        if (!loading && !error && roomId && !availabilityByRoomId[roomId]?.available) setRoomId(null);
    }, [availabilityByRoomId, error, loading, roomId, setRoomId]);

    if (loading) {
        return (
            <div className="grid gap-6 md:grid-cols-2">
                {[1, 2].map((item) => (
                    <div key={item} className="h-72 animate-pulse rounded-lg border border-[var(--inn-line)] bg-[var(--inn-mist)]" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {error && (
                <div className="rounded-md border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                {rooms.map((room) => {
                    const availability = availabilityByRoomId[room.id];
                    const isAvailable = availability?.available ?? false;
                    const isSelected = roomId === room.id;

                    return (
                        <motion.button
                            key={room.id}
                            type="button"
                            whileHover={isAvailable ? { y: -6 } : undefined}
                            onClick={() => {
                                if (isAvailable) {
                                    setRoomId(room.id);
                                }
                            }}
                            disabled={!isAvailable}
                            className={`group overflow-hidden rounded-lg border text-left transition-colors ${
                                isSelected
                                    ? 'border-[var(--inn-line)] bg-[var(--inn-mist)]'
                                    : 'border-[var(--inn-line)] inn-paper'
                            } ${!isAvailable ? 'cursor-not-allowed opacity-60 grayscale-[0.15]' : ''}`}
                        >
                            <div className="relative h-52 overflow-hidden">
                                <Image
                                    src={room.images[0] || "/logo.png"}
                                    alt={room.name}
                                    fill
                                    sizes="(max-width: 720px) 100vw, 36vw"
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,8,22,0.06)_0%,rgba(5,8,22,0.78)_100%)]" />
                                <div className="absolute right-4 top-4 rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-3 py-1.5 text-sm font-bold text-[var(--ink-blue)]">
                                    EUR {room.pricePerNight}
                                    <span className="ml-1 text-[10px] text-[var(--inn-muted)]">/ night</span>
                                </div>
                                {isSelected && (
                                    <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-blue)]">
                                        <CheckCircle2 size={13} />
                                        Selected
                                    </div>
                                )}
                                {!isAvailable && (
                                    <div className="absolute left-4 top-4 inline-flex rounded-full border border-red-400/20 bg-red-400/12 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-red-800">
                                        Unavailable
                                    </div>
                                )}
                            </div>

                            <div className="p-5">
                                <h3 className="text-2xl font-bold text-[var(--inn-ink)]">{room.name}</h3>
                                <p className="mt-2 text-sm leading-6 text-[var(--inn-muted)]">
                                    {room.description ?? 'Comfortable stay in the heart of Belgrade.'}
                                </p>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {room.amenities.slice(0, 3).map((amenity) => (
                                        <span
                                            key={amenity}
                                            className="rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--inn-muted)]"
                                        >
                                            {amenity}
                                        </span>
                                    ))}
                                </div>

                                {!isAvailable && availability?.reason && (
                                    <p className="mt-4 text-xs leading-5 text-red-800">{availability.reason}</p>
                                )}

                                <div className="mt-5 flex items-center justify-between border-t border-[var(--inn-line)] pt-4">
                                    <div className="flex flex-wrap gap-4 text-xs text-[var(--inn-muted)]">
                                        <span className="inline-flex items-center gap-2">
                                            <Users size={14} className="text-[var(--ink-blue)]" />
                                            {room.capacity} guests
                                        </span>
                                        <span className="inline-flex items-center gap-2">
                                            <BedDouble size={14} className="text-[var(--ink-blue)]" />
                                            {room.beds} beds
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </motion.button>
                    );
                })}
            </div>

            {!loading && rooms.length > 0 && !hasAvailableRooms && (
                <div className="rounded-md border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                    No rooms are currently available for the selected dates. Try a different stay window to see more options.
                </div>
            )}

            <div className="flex flex-col gap-3 rounded-lg border border-[var(--inn-line)] inn-paper p-5 md:flex-row md:items-center md:justify-between">
                <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-3 rounded-full border border-[var(--inn-line)] bg-[var(--inn-mist)] px-5 py-3 text-sm font-medium text-[var(--inn-muted)] transition-colors hover:text-[var(--inn-ink)]"
                >
                    <ArrowLeft size={15} className="text-[var(--ink-blue)]" />
                    Back to dates
                </button>
                <button
                    type="button"
                    disabled={!roomId}
                    onClick={() => setStep(3)}
                    className={`btn-primary justify-center gap-2 px-8 py-3.5 ${!roomId ? 'cursor-not-allowed opacity-50 grayscale' : ''}`}
                >
                    Next Details
                    <ArrowRight size={16} />
                </button>
            </div>
        </div>
    );
}
