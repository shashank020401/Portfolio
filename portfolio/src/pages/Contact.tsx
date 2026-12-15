import { motion, useReducedMotion } from "framer-motion";

import { MessageSquare, Sparkles } from "lucide-react";

import ContactHero from "../components/Contact/ContactHero";
import ContactForm from "../components/Contact/ContactForm";
import ContactInfo from "../components/Contact/ContactInfo";

export default function Contact() {
  const reduce = useReducedMotion();

  return (
    <div className="relative w-full overflow-hidden">
      <ContactHero />

      <section
        id="contact-form"
        className="
          relative isolate w-full
          overflow-hidden
          section-space
        "
      >
        {/* Ambient lighting */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -left-40 top-1/3 -z-10
            size-[500px] rounded-full
            bg-primary/[0.04] blur-[160px]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-40 bottom-0 -z-10
            size-[500px] rounded-full
            bg-primary/[0.035] blur-[160px]
          "
        />

        <div
          className="
            mx-auto max-w-[1400px]
            px-6 sm:px-10 lg:px-16 xl:px-24
          "
        >
          {/* Section heading */}

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: reduce ? 0 : 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              mb-12 flex flex-col gap-6
              lg:flex-row lg:items-end
              lg:justify-between
            "
          >
            <div>
              <div
                className="
                  mb-6 inline-flex items-center gap-3
                  rounded-full border border-primary/20
                  bg-primary/5 px-4 py-2
                "
              >
                <MessageSquare size={16} className="text-primary" />

                <span
                  className="
                    font-mono text-[10px]
                    uppercase tracking-[0.2em]
                    text-primary
                  "
                >
                  Get In Touch / 02
                </span>
              </div>

              <h2
                className="
                  font-display
                  text-[clamp(2.8rem,6vw,5.5rem)]
                  font-bold leading-[0.95]
                  tracking-[-0.055em]
                "
              >
                Let's start a
                <span className="mt-2 block text-primary">conversation.</span>
              </h2>
            </div>

            <p
              className="
                max-w-sm text-sm leading-[1.85]
                text-muted sm:text-base
              "
            >
              Reach out for career opportunities, project collaborations or
              professional connections.
            </p>
          </motion.div>

          {/* Contact layout */}

          <div
            className="
              grid items-start gap-8
              lg:grid-cols-[1.35fr_1fr]
              lg:gap-10
            "
          >
            <ContactForm />

            <ContactInfo />
          </div>

          {/* Bottom signature */}

          <div
            className="
              mt-14 flex items-center
              justify-between gap-4
              border-t border-white/10 pt-6
            "
          >
            <span
              className="
                font-mono text-[9px] uppercase
                tracking-widest text-muted
              "
            >
              Connect. Collaborate. Create.
            </span>

            <div className="hidden items-center gap-2 sm:flex">
              <Sparkles size={15} className="text-primary" />

              <span
                className="
                  font-mono text-[9px] uppercase
                  tracking-widest text-primary
                "
              >
                Great Things Start Here
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
