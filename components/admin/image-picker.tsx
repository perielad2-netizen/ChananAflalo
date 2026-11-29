"use client";

import { useState } from "react";

export function ImagePicker({ name, label }: { name: string; label: string }) {
  const [fileName, setFileName] = useState("");
  return (
    <label className="block">
      <span className="text-sm text-navy">{label}</span>
      <span className="mt-2 flex flex-wrap items-center gap-3">
        <span className="inline-flex h-11 items-center border border-navy bg-white px-4">בחירת תמונה</span>
        <span className="text-sm text-muted">{fileName || "לא נבחרה תמונה"}</span>
      </span>
      <input
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
      />
    </label>
  );
}
