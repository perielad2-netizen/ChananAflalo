export function TextField({ label, name, defaultValue = "", type = "text" }: { label: string; name: string; defaultValue?: string; type?: string }) {
  return (
    <label className="block">
      <span className="text-sm text-navy">{label}</span>
      <input name={name} type={type} defaultValue={defaultValue} className="mt-2 h-11 w-full border border-line bg-white px-3" />
    </label>
  );
}

export function AreaField({ label, name, defaultValue = "", rows = 8 }: { label: string; name: string; defaultValue?: string; rows?: number }) {
  return (
    <label className="block">
      <span className="text-sm text-navy">{label}</span>
      <textarea name={name} defaultValue={defaultValue} rows={rows} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
    </label>
  );
}

export function CheckField({ label, name, defaultChecked = false }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <span>{label}</span>
    </label>
  );
}
