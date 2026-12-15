import {
  useState,
  useRef,
  type FormEvent,
} from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  Send,
  UserRound,
  Mail,
  MessageSquare,
  Type,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import emailjs from "@emailjs/browser";

const EASE = [0.22, 1, 0.36, 1] as const;

const initialForm = {
  from_name: "",
  from_email: "",
  subject: "",
  message: "",
};

type FormStatus =
  | "idle"
  | "sending"
  | "success"
  | "error";

const inputClass = `
  w-full rounded-xl border border-white/10
  bg-background/70 px-4 py-4
  text-sm text-foreground outline-none
  placeholder:text-muted/50
  transition-all duration-300
  focus:border-primary/50
  focus:shadow-[0_0_20px_#C2F52708]
  disabled:opacity-50
`;

export default function ContactForm() {
  const reduce = useReducedMotion();

  const [form, setForm] = useState(initialForm);

  const [status, setStatus] =
    useState<FormStatus>("idle");

  const [feedback, setFeedback] = useState("");

  const sendingRef = useRef(false);

  const honeypotRef =
    useRef<HTMLInputElement>(null);

  function updateField(
    field: keyof typeof initialForm,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (status === "success" || status === "error") {
      setStatus("idle");
      setFeedback("");
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (sendingRef.current) return;

    if (honeypotRef.current?.value) return;

    const payload = {
      from_name: form.from_name.trim(),
      from_email: form.from_email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    if (
      !payload.from_name ||
      !payload.from_email ||
      !payload.subject ||
      !payload.message
    ) {
      setStatus("error");
      setFeedback("Please complete all required fields.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        payload.from_email,
      )
    ) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }

    if (payload.message.length < 10) {
      setStatus("error");
      setFeedback(
        "Your message must contain at least 10 characters.",
      );
      return;
    }

    const serviceId =
      import.meta.env.VITE_EMAILJS_SERVICE_ID;

    const templateId =
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

    const publicKey =
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setStatus("error");

      setFeedback(
        "Email service is not configured. Please contact me directly.",
      );

      return;
    }

    sendingRef.current = true;

    setStatus("sending");
    setFeedback("");

    try {
      await emailjs.send(
        serviceId,
        templateId,
        payload,
        { publicKey },
      );

      setStatus("success");

      setFeedback(
        "Your message has been sent successfully. Thank you for reaching out!",
      );

      setForm(initialForm);
    } catch {
      setStatus("error");

      setFeedback(
        "Unable to send your message. Please try again or contact me directly.",
      );
    } finally {
      sendingRef.current = false;
    }
  }

  const isSending = status === "sending";

  return (
    <motion.div
      initial={
        reduce ? false : { opacity: 0, y: 30 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: reduce ? 0 : 0.8,
        ease: EASE,
      }}
      className="
        relative isolate overflow-hidden
        rounded-[30px] border border-white/10
        bg-surface/80 p-6 backdrop-blur-2xl
        sm:p-8 lg:p-10
      "
    >
      {/* Ambient glow */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-24 -top-24 -z-10
          size-72 rounded-full
          bg-primary/[0.06] blur-[100px]
        "
      />

      {/* Illuminated border */}

      <span
        aria-hidden="true"
        className="
          absolute inset-x-[15%] top-0 h-px
          bg-linear-to-r from-transparent
          via-primary/60 to-transparent
        "
      />

      {/* Form heading */}

      <div className="mb-8 flex items-start gap-4">
        <div
          className="
            flex size-14 shrink-0 items-center
            justify-center rounded-2xl
            border border-primary/20
            bg-primary/10 text-primary
            shadow-[0_0_30px_#C2F52715]
          "
        >
          <MessageSquare size={25} />
        </div>

        <div>
          <p
            className="
              font-mono text-[9px] uppercase
              tracking-[0.2em] text-primary
            "
          >
            Communication / 01
          </p>

          <h3
            className="
              mt-2 font-display text-2xl
              font-bold tracking-tight sm:text-3xl
            "
          >
            Send me a message
            <span className="text-primary">.</span>
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Have an opportunity or an idea?
            I'd love to hear from you.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        aria-busy={isSending}
      >
        {/* Basic spam trap */}

        <div
          aria-hidden="true"
          className="absolute -left-[9999px]"
        >
          <input
            ref={honeypotRef}
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        {/* Name and email */}

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="
                mb-3 flex items-center gap-2
                text-xs font-medium text-muted
              "
            >
              <UserRound
                size={15}
                className="text-primary"
              />

              Full Name *
            </label>

            <input
              id="contact-name"
              name="from_name"
              type="text"
              required
              maxLength={100}
              autoComplete="name"
              disabled={isSending}
              value={form.from_name}
              onChange={(event) =>
                updateField(
                  "from_name",
                  event.target.value,
                )
              }
              placeholder="Your name"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="
                mb-3 flex items-center gap-2
                text-xs font-medium text-muted
              "
            >
              <Mail
                size={15}
                className="text-primary"
              />

              Email Address *
            </label>

            <input
              id="contact-email"
              name="from_email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              disabled={isSending}
              value={form.from_email}
              onChange={(event) =>
                updateField(
                  "from_email",
                  event.target.value,
                )
              }
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>

        {/* Subject */}

        <div>
          <label
            htmlFor="contact-subject"
            className="
              mb-3 flex items-center gap-2
              text-xs font-medium text-muted
            "
          >
            <Type size={15} className="text-primary" />

            Subject *
          </label>

          <input
            id="contact-subject"
            name="subject"
            required
            maxLength={150}
            disabled={isSending}
            value={form.subject}
            onChange={(event) =>
              updateField(
                "subject",
                event.target.value,
              )
            }
            placeholder="What would you like to discuss?"
            className={inputClass}
          />
        </div>

        {/* Message */}

        <div>
          <label
            htmlFor="contact-message"
            className="
              mb-3 flex items-center gap-2
              text-xs font-medium text-muted
            "
          >
            <MessageSquare
              size={15}
              className="text-primary"
            />

            Your Message *
          </label>

          <textarea
            id="contact-message"
            name="message"
            required
            rows={6}
            minLength={10}
            maxLength={2000}
            disabled={isSending}
            value={form.message}
            onChange={(event) =>
              updateField(
                "message",
                event.target.value,
              )
            }
            placeholder="Tell me about your opportunity, project or idea..."
            className={`${inputClass} resize-y`}
          />

          <div
            className="
              mt-2 flex items-center
              justify-between text-[10px] text-muted
            "
          >
            <span>Minimum 10 characters</span>

            <span>{form.message.length}/2000</span>
          </div>
        </div>

        {/* Feedback */}

        <AnimatePresence>
          {(status === "success" ||
            status === "error") && (
            <motion.div
              role={status === "error" ? "alert" : "status"}
              initial={
                reduce
                  ? false
                  : { opacity: 0, y: 10 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`
                flex items-start gap-3 rounded-xl
                border p-4 text-sm leading-relaxed
                ${
                  status === "success"
                    ? "border-primary/20 bg-primary/5 text-primary"
                    : "border-red-500/20 bg-red-500/10 text-red-400"
                }
              `}
            >
              {status === "success" ? (
                <CheckCircle2
                  size={19}
                  className="mt-0.5 shrink-0"
                />
              ) : (
                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0"
                />
              )}

              {feedback}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit button */}

        <motion.button
          type="submit"
          disabled={isSending}
          whileHover={
            reduce || isSending
              ? undefined
              : { scale: 1.015 }
          }
          whileTap={
            reduce || isSending
              ? undefined
              : { scale: 0.98 }
          }
          className="
            group relative flex w-full items-center
            justify-center gap-3 overflow-hidden
            rounded-xl bg-primary px-6 py-4
            text-sm font-bold text-background
            shadow-[0_0_30px_#C2F52720]
            transition-shadow
            hover:shadow-[0_0_45px_#C2F52740]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >
          <span
            aria-hidden="true"
            className="
              absolute inset-0 -translate-x-full
              bg-linear-to-r from-transparent
              via-white/40 to-transparent
              transition-transform duration-700
              motion-safe:group-hover:translate-x-full
            "
          />

          {isSending ? (
            <LoaderCircle
              size={19}
              className="motion-safe:animate-spin"
            />
          ) : (
            <Send size={19} />
          )}

          {isSending ? "Sending Message..." : "Send Message"}

          {!isSending && (
            <ArrowUpRight
              size={17}
              className="
                transition-transform
                group-hover:-translate-y-0.5
                group-hover:translate-x-0.5
              "
            />
          )}
        </motion.button>

        <div
          className="
            flex items-center justify-center
            gap-2 text-center text-[10px] text-muted
          "
        >
          <Sparkles
            size={13}
            className="shrink-0 text-primary"
          />

          Great opportunities begin with a conversation.
        </div>
      </form>
    </motion.div>
  );
}