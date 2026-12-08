import type { Metadata } from "next";
import '../globals.css';
import './operations.css';
import AdminLayoutClient from "./AdminLayoutClient";

export const metadata: Metadata = {
  title: "Admin Panel | Hostel Downtown Inn",
  description: "Administrative dashboard for Hostel Downtown Inn.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="hostel-operations antialiased bg-primary text-white font-body">
                <AdminLayoutClient>
                    {children}
                </AdminLayoutClient>
            </body>
        </html>
    );
}
