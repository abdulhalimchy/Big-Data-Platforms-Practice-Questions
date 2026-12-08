import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Big Data Platforms - Exam Practice",
  description: "Lecture-by-lecture practice questions for the Big Data Platforms exam. Progress is saved in your browser.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b print:hidden border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
            <Link href="/" className="mr-auto flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-sm text-white">BD</span>
              <span>
                Big Data Platforms <span className="font-normal text-slate-500">· Exam Practice</span>
              </span>
            </Link>
            <Link href="/" className="navlink">
              Lectures
            </Link>
            <Link href="/important/" className="navlink">
              ★ Most important
            </Link>
            <Link href="/written/" className="navlink">
              Written
            </Link>
            <Link href="/cheatsheet/" className="navlink">
              Cheat sheet
            </Link>
            <Link href="/mixed/" className="navlink">
              Mixed quiz
            </Link>
            <Link href="/review/" className="navlink">
              Review
            </Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">{children}</main>
        <footer className="border-t border-slate-200 print:hidden py-5 text-center text-xs text-slate-500 dark:border-slate-800">
          Based on the Big Data Platforms lectures 1-10. Your progress is stored only in this browser (localStorage).
        </footer>
      </body>
    </html>
  );
}
