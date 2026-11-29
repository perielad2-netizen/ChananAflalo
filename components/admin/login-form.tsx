"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";

export function LoginForm({ nextPath, changed }: { nextPath: string; changed: boolean }) {
  const [state, action, pending] = useActionState(loginAction, { message: "" });
  return (
    <form action={action} className="mt-8 space-y-5">
      {changed ? <p role="status" className="text-sm">הסיסמה עודכנה. יש להיכנס מחדש.</p> : null}
      {state.message ? <p role="alert" className="text-sm text-danger">{state.message}</p> : null}
      <input type="hidden" name="next" value={nextPath} />
      <label className="block">
        <span className="text-sm">דוא״ל</span>
        <input name="email" type="email" autoComplete="username" required className="mt-2 h-12 w-full border border-line bg-white px-3" />
      </label>
      <label className="block">
        <span className="text-sm">סיסמה</span>
        <input name="password" type="password" autoComplete="current-password" required className="mt-2 h-12 w-full border border-line bg-white px-3" />
      </label>
      <button disabled={pending} className="focus-gold h-12 w-full bg-navy text-ivory">{pending ? "נכנס…" : "כניסה"}</button>
    </form>
  );
}
