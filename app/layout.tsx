import type { Metadata } from 'next';
import './globals.css';
import Shell from '@/components/Shell';

export const metadata: Metadata = {
  title: 'LEGION Command Center',
  description: 'LEGION Visual Command Center — Intelligence Dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0a0a0f] text-slate-200 min-h-screen">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
