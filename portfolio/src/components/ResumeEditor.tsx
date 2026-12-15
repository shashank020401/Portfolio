import { useRef, useState } from "react";
import { FileUp } from "lucide-react";

export default function ResumeEditor() {
  const picker = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function replace(file: File) {
    if (!/\.pdf$/i.test(file.name) || !file.size || file.size > 10 * 1024 ** 2) {
      setMessage("Choose a PDF up to 10 MB.");
      return;
    }
    if (!window.confirm(`Replace your portfolio resume with “${file.name}”?`)) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/__resume", {
        method: "POST",
        headers: { "Content-Type": "application/pdf", "X-Resume-Update": "1" },
        body: file,
      });
      if (response.status === 415) setMessage("This file doesn't look like a PDF.");
      else if (response.status === 204) setMessage("Resume saved locally. Redeploy to publish it.");
      else setMessage("Couldn't save the resume. Use the local dev server.");
    } catch {
      setMessage("Connection lost. Check the resume before trying again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 text-center lg:text-left">
      <input hidden type="file" accept=".pdf,application/pdf" ref={picker}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void replace(file);
        }} />
      <button type="button" disabled={saving} onClick={() => picker.current?.click()}
        className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-primary disabled:opacity-50">
        <FileUp size={15} aria-hidden="true" />
        {saving ? "Saving…" : "Change Resume"}
      </button>
      <span className="ml-3 text-xs text-muted">PDF · 10 MB max</span>
      <p role="status" className="mt-2 text-sm text-muted empty:hidden">{message}</p>
    </div>
  );
}
