
import Link from "next/link";
import { LayoutDashboard, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f5f5] px-6">
      <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-lg sm:p-16">

        <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-lg">
          <LayoutDashboard size={32} />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-blue-700 sm:text-4xl">
          Customer Relationship
          <span className="mt-2 block text-blue-700">
            Management System
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-gray-500">
          Manage your leads, customers, and sales activities
          efficiently with one centralized platform.
        </p>

        <Link
          href="/login"
          className="mt-9 inline-flex items-center gap-3 rounded-lg bg-blue-700 px-8 py-3.5 font-semibold text-white shadow-md transition hover:bg-blue-500 hover:shadow-lg"
        >
          Get Started
          <ArrowRight size={18} />
        </Link>

      </div>
    </main>
  );
}
