import "./globals.css";
import { Inter } from "next/font/google";

// Setup the Inter font
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Ably Next.js Chat",
  description: "Realtime chat app built with Next.js and Ably",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark"> {/* You can set 'dark' by default or manage it with a theme-switcher */}
      <body className={`${inter.className} min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-gray-100`}>
        <header className="p-4 bg-white dark:bg-gray-900 text-center shadow-md border-b border-gray-200 dark:border-gray-800">
          <h1 className="text-2xl font-semibold text-blue-600 dark:text-blue-400">
            💬 Ably Realtime Chat
          </h1>
        </header>

        <main className="flex justify-center p-4 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}