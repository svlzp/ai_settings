import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import Link from "next/link";
import { cookies } from "next/headers";
import "./globals.css";
import LogoutButton from "@/components/LogoutButton";
import MobileNav from "@/components/MobileNav";
import { COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { PROFILES, PROFILE_COOKIE, type ProfileKey } from "@/lib/config";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CNC AI — Панель управления",
  description: "Управление CNC Knowledge Base, тесты, загрузка документов",
};

const navLinks = [
  { href: "/", label: "Дашборд" },
  { href: "/kb", label: "KB Manager" },
  { href: "/prompt", label: "Промпт" },
  { href: "/gaps", label: "Пробелы" },
  { href: "/draft", label: "Генерация" },
  { href: "/upload", label: "Загрузка" },
  { href: "/tests", label: "Тесты" },
];

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const isAuthenticated = token ? !!(await verifySessionToken(token)) : false;

  const profileVal = cookieStore.get(PROFILE_COOKIE)?.value;
  const activeProfile: ProfileKey = profileVal === 'server' ? 'server' : 'local';
  const profileLabel = PROFILES[activeProfile].label;
  const isServer = activeProfile === 'server';

  return (
    <html lang="ru" className={`${geistMono.variable} h-full`}>
      <body className="min-h-full bg-[#0f1117] text-gray-100 flex flex-col">
        {isAuthenticated && (
          <header className="border-b border-gray-800 bg-[#0f1117] sticky top-0 z-50">
            <nav className="relative max-w-7xl mx-auto px-4 h-14 flex items-center gap-5">
              <span className="font-bold text-cyan-400 text-lg mr-2">⚙ CNC AI</span>

              <div className="hidden md:flex md:items-center md:gap-5">
                {navLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="text-gray-300 hover:text-cyan-400 transition-colors text-sm font-medium"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>

              <div className="ml-auto hidden md:flex items-center gap-3">
                <Link
                  href="/settings"
                  className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-colors hover:border-cyan-600 ${
                    isServer
                      ? 'border-orange-700 text-orange-400 bg-orange-950/20'
                      : 'border-gray-700 text-gray-400 bg-gray-900'
                  }`}
                  title="Настройки профиля"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isServer ? 'bg-orange-400' : 'bg-green-400'}`} />
                  {isServer ? '🖥' : '💻'} {profileLabel}
                </Link>
                <LogoutButton />
              </div>

              <div className="ml-auto md:hidden">
                <MobileNav navLinks={navLinks} profileLabel={profileLabel} isServer={isServer} />
              </div>
            </nav>
          </header>
        )}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">{children}</main>
        <footer className="border-t border-gray-800 text-center text-gray-600 text-xs py-3">
          CNC AI Management · Open WebUI + Ollama
        </footer>
      </body>
    </html>
  );
}
