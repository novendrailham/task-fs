"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { useAdmin } from "@/context/AdminContext";
import { api, ApiError } from "@/lib/api";
import type { Ticket } from "@/lib/types";
import { responseFormSchema, type ResponseFormValues } from "@/lib/validation";

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:ring-rose-500/20";

export function AddResponseForm({
  ticketId,
  onAdded,
}: {
  ticketId: number;
  onAdded: (ticket: Ticket) => void;
}) {
  const { adminToken } = useAdmin();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResponseFormValues>({
    resolver: zodResolver(responseFormSchema),
    defaultValues: { authorName: "Support Agent", message: "" },
  });

  async function onSubmit(values: ResponseFormValues) {
    setServerError(null);
    try {
      const updated = await api.addResponse(ticketId, values, adminToken);
      reset({ authorName: values.authorName, message: "" });
      onAdded(updated);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Failed to add response.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
      {serverError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {serverError}
        </div>
      )}

      <div>
        <label htmlFor="authorName" className="text-sm font-medium text-zinc-700">
          Author
        </label>
        <input
          id="authorName"
          className={inputClass}
          aria-invalid={Boolean(errors.authorName)}
          {...register("authorName")}
        />
        {errors.authorName && (
          <p className="mt-1 text-xs text-rose-600">{errors.authorName.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-medium text-zinc-700">
          Response
        </label>
        <textarea
          id="message"
          rows={4}
          className={inputClass}
          placeholder="Write a reply to the requester…"
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
        />
        {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>}
      </div>

      <div className="flex justify-end">
        <Button type="submit" size="sm" loading={isSubmitting}>
          {!isSubmitting && <Send />}
          {isSubmitting ? "Sending…" : "Add response"}
        </Button>
      </div>
    </form>
  );
}
