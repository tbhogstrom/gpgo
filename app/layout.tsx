import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Garbage People Go Outside',
  description: 'Trail meal recipes for garbage people who go outside',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50">
        <header className="bg-stone-800 text-white shadow-lg no-print">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <a href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <span className="text-2xl">🏕️</span>
              <div>
                <h1 className="text-xl font-bold leading-tight">Garbage People Go Outside</h1>
                <p className="text-stone-400 text-xs">Trail meal recipes for the dirty and hungry</p>
              </div>
            </a>
            <nav className="flex items-center gap-4">
              <a
                href="/"
                className="text-stone-300 hover:text-white transition-colors text-sm font-medium"
              >
                Recipes
              </a>
            </nav>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
        <footer className="mt-12 py-6 text-center text-stone-400 text-sm no-print">
          <p>🏔️ Eat garbage, go outside, repeat.</p>
        </footer>
      </body>
    </html>
  );
}
