import Link from "next/link";
import { CreateTicketForm } from "@/components/tickets/CreateTicketForm";

export const metadata = {
  title: "New ticket — Support Desk",
};

export default function NewTicketPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-slate-500 transition-colors hover:text-slate-700"
      >
        <span aria-hidden>←</span> Back to tickets
      </Link>

      <div className="mt-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create a ticket</h1>
        <p className="text-sm text-slate-500">
          Tell us what is going on and our team will help you out.
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <CreateTicketForm />
      </div>
    </div>
  );
}
