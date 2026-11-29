"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitInquiry } from "@/app/actions/inquiry";
import { inquiryInitial } from "@/lib/forms";

export function InquiryForm({ topics }: { topics: string[] }) {
  const [state, action, pending] = useActionState(submitInquiry, inquiryInitial);
  if (state.ok) {
    return (
      <div role="status" className="border border-teal/30 bg-teal-soft px-6 py-8">
        <p className="font-serif text-2xl text-navy">פנייתך התקבלה. ניצור עמך קשר בהתאם לפרטים שמסרת.</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6" noValidate>
      {state.message ? <p role="alert" className="text-sm text-danger">{state.message}</p> : null}
      <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company">חברה</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <Field label="שם" name="name" error={state.errors.name} autoComplete="name" />
      <Field label="מספר טלפון או כתובת דוא״ל" name="contact" error={state.errors.contact} autoComplete="tel" />
      <div>
        <label htmlFor="message" className="block text-sm text-navy">ההודעה</label>
        <textarea id="message" name="message" rows={6} aria-invalid={state.errors.message ? true : undefined} placeholder="כתבו כאן את הפנייה. היא נשלחת מתוך האתר." className={`mt-2 w-full border-b bg-transparent py-2 text-base leading-7 outline-none ${state.errors.message ? "border-danger" : "border-line"}`} />
        {state.errors.message ? <p className="mt-2 text-sm text-danger">{state.errors.message}</p> : null}
      </div>
      <div>
        <label htmlFor="topic" className="block text-sm text-navy">תחום הפנייה <span className="text-muted">(רשות)</span></label>
        <select id="topic" name="topic" defaultValue="" className="mt-2 h-12 w-full border-b border-line bg-transparent text-base">
          <option value="">בחירה</option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>{topic}</option>
          ))}
        </select>
        {state.errors.topic ? <p className="mt-2 text-sm text-danger">{state.errors.topic}</p> : null}
      </div>
      <fieldset>
        <legend className="text-sm text-navy">אופן יצירת קשר מועדף</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {[
            ["PHONE", "טלפון"],
            ["EMAIL", "דוא״ל"],
            ["EITHER", "ללא העדפה"],
          ].map(([value, label]) => (
            <label key={value} className="flex min-h-12 items-center gap-3 border border-line px-3">
              <input type="radio" name="preferredMethod" value={value} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {state.errors.preferredMethod ? <p className="mt-2 text-sm text-danger">{state.errors.preferredMethod}</p> : null}
      </fieldset>
      <label className="flex items-start gap-3 text-sm leading-7">
        <input className="mt-2" type="checkbox" name="consent" value="yes" />
        <span>אני מאשר/ת את <Link className="underline" href="/מדיניות-פרטיות">מדיניות הפרטיות</Link> ומבין/ה שההודעה נשמרת אצל המנהל ואינה מתפרסמת באתר.</span>
      </label>
      {state.errors.consent ? <p className="text-sm text-danger">{state.errors.consent}</p> : null}
      <button type="submit" disabled={pending} className="focus-gold h-12 w-full bg-navy px-6 text-ivory disabled:opacity-70 sm:w-auto">
        {pending ? "שולח…" : "שליחת פנייה אישית"}
      </button>
    </form>
  );
}

function Field({ label, name, error, autoComplete }: { label: string; name: string; error?: string; autoComplete?: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm text-navy">{label}</label>
      <input id={name} name={name} autoComplete={autoComplete} aria-invalid={error ? true : undefined} className={`mt-2 h-12 w-full border-b bg-transparent text-base outline-none ${error ? "border-danger" : "border-line"}`} />
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </div>
  );
}
