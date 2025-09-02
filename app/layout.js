import { Inter } from 'next/font/google';
import './globals.css';
import SessionProvider from './providers/SessionProvider';
import Navbar from '../components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Real Estate Platform',
  description: 'Find your dream property with our comprehensive real estate platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
        </SessionProvider>
      </body>
    </html>
  );
}
