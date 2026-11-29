"use client";

import { useActionState } from "react";
import { idleForm, type FormState } from "@/lib/forms";

export function AdminForm({
  action,
  children,
  submitLabel = "שמירה",
  multipart = false,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel?: string;
  multipart?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, idleForm);
  return (
    <form action={formAction} encType={multipart ? "multipart/form-data" : undefined} className="space-y-5">
      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "border border-teal/30 bg-teal-soft px-4 py-3 text-sm" : "border border-danger/30 bg-white px-4 py-3 text-sm text-danger"}>
          {state.message}
        </p>
      ) : null}
      {children}
      <button type="submit" disabled={pending} className="focus-gold h-11 bg-navy px-5 text-ivory disabled:opacity-70">
        {pending ? "שומר…" : submitLabel}
      </button>
    </form>
  );
}
