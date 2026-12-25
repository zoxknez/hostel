import { createHash, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { NextRequest, NextResponse } from 'next/server';
import { applyAdminSessionCookie, clearAdminSessionCookie, isAdminConfigured } from '@/lib/admin-session';

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED_KEYS = 2048;
const attempts = new Map<string, { count: number; resetAt: number }>();

function requestKey(request: NextRequest) {
    // Vercel overwrites x-forwarded-for with the verified external address.
    // On other/development hosts, do not trust a client-supplied forwarding header.
    const address = process.env.VERCEL === '1'
        ? request.headers.get('x-forwarded-for')?.trim() : undefined;
    return address && isIP(address) ? address : 'unknown';
}

function consumeAttempt(key: string, now = Date.now()) {
    for (const [current, entry] of attempts) {
        if (entry.resetAt <= now) attempts.delete(current);
    }
    // Bound memory even when many source addresses are seen.
    if (!attempts.has(key) && attempts.size >= MAX_TRACKED_KEYS) key = 'overflow';
    let entry = attempts.get(key);
    if (!entry) {
        entry = { count: 0, resetAt: now + WINDOW_MS };
        attempts.set(key, entry);
    }
    if (entry.count >= MAX_ATTEMPTS) {
        return { allowed: false as const, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
    }
    entry.count += 1;
    return { allowed: true as const, key };
}

const noStore = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword?.trim() || !isAdminConfigured()) {
        return NextResponse.json({ error: 'Admin login unavailable' }, { status: 503, headers: noStore });
    }
    const attempt = consumeAttempt(requestKey(request));
    if (!attempt.allowed) {
        return NextResponse.json({ error: 'Too many attempts. Try again later.' }, {
            status: 429,
            headers: { ...noStore, 'Retry-After': String(attempt.retryAfter) },
        });
    }

    try {
        const body = await request.json();
        const password = body?.password;
        if (typeof password !== 'string' || password.length > 1024) {
            return NextResponse.json({ error: 'Invalid password' }, { status: 401, headers: noStore });
        }
        const hash = (value: string) => createHash('sha256').update(value).digest();
        if (timingSafeEqual(hash(password), hash(adminPassword))) {
            const response = await applyAdminSessionCookie(NextResponse.json({ success: true }, { headers: noStore }));
            // Do not reset a shared overflow bucket on one valid login.
            if (attempt.key !== 'overflow') attempts.delete(attempt.key);
            return response;
        }
        return NextResponse.json({ error: 'Invalid password' }, { status: 401, headers: noStore });
    } catch {
        return NextResponse.json({ error: 'Invalid login request' }, { status: 400, headers: noStore });
    }
}

export async function DELETE() {
    return clearAdminSessionCookie(NextResponse.json({ success: true }, { headers: noStore }));
}
