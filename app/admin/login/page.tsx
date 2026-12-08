'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
    const [password, setPassword] = useState('');
    const [busy,setBusy]=useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if(busy)return;
        setBusy(true);setError('');

        try {
            const res = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password })
            });

            if (res.ok) {
                router.push('/admin');
            } else {
                const data = await res.json();
                setError(data.error || 'Invalid admin password');
            }
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {setBusy(false);}
    };

    return (
        <section className="ops-login">
            <Image src="/logo.png" alt="Hostel Downtown Inn" width={72} height={72} />
            <header className="ops-head"><div><p className="ops-kicker">Hostel operations</p><h1>Admin sign-in</h1><p>Enter the admin password to continue.</p></div></header>
            <form onSubmit={handleLogin} className="ops-workspace">
                <label className="ops-field">Admin password
                    <input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required disabled={busy}/>
                </label>
                {error && <p className="ops-error" role="alert">{error}</p>}
                <button className="ops-button ops-primary" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
            </form>
        </section>
    );
}
