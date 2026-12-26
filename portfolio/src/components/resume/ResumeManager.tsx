import { useRef, useState } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  FileText,
  Upload,
  Download,
  Eye,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import useResume from "../../hooks/useResume";

export default function ResumeManager() {
  const inputRef = useRef<HTMLInputElement>(null);

  const reduce = useReducedMotion();

  const [fileName, setFileName] = useState(
    "Shashank_Resume.pdf",
  );

  const {
    resumeUrl,
    uploading,
    error,
    success,
    updateResume,
    download,
  } = useResume();

  async function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const uploaded = await updateResume(file);

    if (uploaded) {
      setFileName(file.name);
    }

    event.target.value = "";
  }

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.6 }}
      className="
        relative isolate overflow-hidden
        rounded-[32px] border border-white/10
        bg-surface/80 p-6 backdrop-blur-xl
        sm:p-10
      "
    >
      {/* Ambient Glow */}

      <div
        className="
          pointer-events-none absolute
          -right-20 -top-20 -z-10
          size-72 rounded-full
          bg-primary/10 blur-[100px]
        "
      />

      {/* Header */}

      <div className="mb-8 flex items-center gap-4">
        <div
          className="
            flex size-14 shrink-0 items-center
            justify-center rounded-2xl
            bg-primary text-background
            shadow-[0_0_30px_#C2F52730]
          "
        >
          <FileText size={26} />
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold">
            Résumé Manager
            <span className="text-primary">.</span>
          </h2>

          <p className="mt-1 text-sm text-muted">
            Manage your professional résumé.
          </p>
        </div>
      </div>

      {/* Admin Badge */}

      <div
        className="
          mb-6 inline-flex items-center gap-2
          rounded-full border border-primary/20
          bg-primary/5 px-4 py-2
          font-mono text-[10px] uppercase
          tracking-widest text-primary
        "
      >
        <ShieldCheck size={14} />
        Admin Management
      </div>

      {/* Current File */}

      <motion.div
        whileHover={
          reduce
            ? undefined
            : { y: -4, rotateX: 3 }
        }
        className="
          mb-6 flex items-center gap-4
          rounded-2xl border border-white/10
          bg-background/70 p-5
        "
      >
        <div
          className="
            flex size-14 shrink-0 items-center
            justify-center rounded-xl
            border border-primary/20
            bg-primary/10 text-primary
          "
        >
          <FileText size={28} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">
            {fileName}
          </h3>

          <p className="mt-2 text-xs text-muted">
            Portfolio Résumé · PDF
          </p>
        </div>
      </motion.div>

      {/* Hidden File Input */}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleUpload}
        disabled={uploading}
        className="hidden"
      />

      {/* Upload Button */}

      <motion.button
        type="button"
        whileHover={
          reduce || uploading
            ? undefined
            : { scale: 1.02 }
        }
        whileTap={
          reduce ? undefined : { scale: 0.98 }
        }
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="
          flex w-full items-center justify-center
          gap-3 rounded-2xl bg-primary
          px-6 py-4 text-sm font-bold
          text-background
          shadow-[0_0_30px_#C2F52720]
          transition-shadow
          hover:shadow-[0_0_40px_#C2F52740]
          disabled:cursor-not-allowed
          disabled:opacity-60
        "
      >
        {uploading ? (
          <>
            <LoaderCircle
              size={20}
              className="animate-spin"
            />
            Updating Résumé...
          </>
        ) : (
          <>
            <Upload size={20} />
            Update Résumé
          </>
        )}
      </motion.button>

      {/* Preview and Download */}

      <div className="mt-4 grid grid-cols-2 gap-4">
        <a
          href={resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="
            flex items-center justify-center
            gap-2 rounded-xl border
            border-white/10 bg-background/50
            px-4 py-3 text-sm font-medium
            transition-colors
            hover:border-primary/30
            hover:text-primary
          "
        >
          <Eye size={18} />
          Preview
        </a>

        <button
          type="button"
          onClick={download}
          className="
            flex items-center justify-center
            gap-2 rounded-xl border
            border-white/10 bg-background/50
            px-4 py-3 text-sm font-medium
            transition-colors
            hover:border-primary/30
            hover:text-primary
          "
        >
          <Download size={18} />
          Download
        </button>
      </div>

      {/* Feedback */}

      <AnimatePresence>
        {success && (
          <motion.div
            role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              mt-5 flex items-center gap-3
              rounded-xl border border-primary/20
              bg-primary/5 p-4
              text-sm text-primary
            "
          >
            <CheckCircle2
              size={20}
              className="shrink-0"
            />

            {success}
          </motion.div>
        )}

        {error && (
          <motion.div
            role="alert"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              mt-5 flex items-center gap-3
              rounded-xl border border-red-500/20
              bg-red-500/5 p-4
              text-sm text-red-400
            "
          >
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}

      <div
        className="
          mt-7 flex flex-wrap items-center
          justify-between gap-3
          border-t border-white/10 pt-5
        "
      >
        <span className="font-mono text-[10px] text-muted">
          PDF ONLY · MAX 5 MB
        </span>

        <span
          className="
            flex items-center gap-2
            font-mono text-[10px] text-primary
          "
        >
          <Sparkles size={13} />
          CLOUD STORAGE
        </span>
      </div>
    </motion.div>
  );
}