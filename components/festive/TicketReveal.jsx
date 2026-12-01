"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Gift, X } from "lucide-react";
import { TICKET_CODE, TICKET_EXPIRES } from "@/lib/festive";
import { useFestive } from "./FestiveProvider";
import ClaimForm from "./ClaimForm";

const EASE = [0.22, 1, 0.36, 1];
const CONFETTI_COLORS = ["#C9A227", "#7A1E2B", "#1F4D35", "#EBE6D4", "#D9B64E"];

function Confetti({ pieces }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute left-1/2 top-1/2 block"
          style={{
            width: p.w,
            height: p.h,
            background: p.color,
            borderRadius: p.round ? "50%" : 1,
          }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0, scale: 0.6 }}
          animate={{
            // Out from the middle, then carried down by gravity.
            x: [0, p.dx * 0.65, p.dx],
            y: [0, p.dy, p.dy + p.fall],
            opacity: [0, 1, 0],
            rotate: [0, p.spin * 0.5, p.spin],
            scale: [0.6, 1, 0.9],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: ["easeOut", "easeIn"],
            times: [0, 0.4, 1],
          }}
        />
      ))}
    </div>
  );
}

export default function TicketReveal() {
  const { open, closeTicket } = useFestive();
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState("ticket"); // ticket | form | sent
  const closeRef = useRef(null);
  const lastFocused = useRef(null);

  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const angle = (i / 36) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 150 + Math.random() * 280;
        return {
          id: i,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist * 0.72,
          fall: 180 + Math.random() * 320,
          spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 540),
          w: 5 + Math.random() * 7,
          h: 8 + Math.random() * 12,
          round: Math.random() > 0.72,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          delay: 0.18 + Math.random() * 0.22,
          duration: 1.5 + Math.random() * 1.1,
        };
      }),
    []
  );

  // Escape to close, and send focus back where it came from afterwards.
  useEffect(() => {
    if (!open) return;
    lastFocused.current = document.activeElement;
    const onKey = (e) => {
      if (e.key === "Escape") closeTicket();
    };
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => closeRef.current?.focus(), 80);
    return () => {
      document.removeEventListener("keydown", onKey);
      clearTimeout(t);
      if (lastFocused.current instanceof HTMLElement) lastFocused.current.focus();
    };
  }, [open, closeTicket]);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      // Keep a sent claim sent, so reopening can't submit twice by accident.
      setStep((s) => (s === "sent" ? "sent" : "ticket"));
    }
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TICKET_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard can be blocked; the code is on screen to read either way.
    }
  };

  const card = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.42, y: 90, rotate: -10 },
        animate: { opacity: 1, scale: 1, y: 0, rotate: 0 },
        exit: { opacity: 0, scale: 0.9, y: 40 },
      };

  // Each step turns the card over rather than cutting to the next panel.
  const face = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, rotateY: 70 },
        animate: { opacity: 1, rotateY: 0 },
        exit: { opacity: 0, rotateY: -70 },
      };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="festive-ticket-title"
        >
          <motion.div
            className="absolute inset-0 bg-ink/80 backdrop-blur-md"
            onClick={closeTicket}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          />

          {!reduce && step === "ticket" && <Confetti pieces={pieces} />}

          <motion.div
            {...card}
            transition={
              reduce
                ? { duration: 0.3 }
                : { type: "spring", stiffness: 140, damping: 14, mass: 0.9, delay: 0.1 }
            }
            style={{ perspective: 1200 }}
            className="relative my-auto w-full max-w-[460px]"
          >
            {/* Gold foil edge */}
            <motion.div
              layout
              transition={{ duration: 0.4, ease: EASE }}
              className="ticket-notch rounded-[20px] bg-gradient-to-br from-gold via-[#F0D98A] to-gold p-[2px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75)]"
            >
              <div className="ticket-notch relative overflow-hidden rounded-[18px] bg-bone-light">
                {/* Shimmer sweep — only across the ticket face; over the claim
                    form it would wash out the fields as it passed. */}
                {!reduce && step === "ticket" && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/3 z-10 w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/70 to-transparent"
                    initial={{ x: 0 }}
                    animate={{ x: ["0%", "520%"] }}
                    transition={{ duration: 1.5, delay: 0.75, repeat: Infinity, repeatDelay: 4.5, ease: "easeInOut" }}
                  />
                )}

                <button
                  ref={closeRef}
                  type="button"
                  onClick={closeTicket}
                  aria-label="Close"
                  className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full text-ink/45 transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  <X size={17} />
                </button>

                <AnimatePresence mode="wait" initial={false}>
                  {step === "ticket" && (
                    <motion.div key="ticket" {...face} transition={{ duration: 0.45, ease: EASE }}>
                      <div className="px-8 pb-7 pt-9 text-center sm:px-10">
                        <motion.p
                          className="eyebrow text-holly"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
                        >
                          You found it
                        </motion.p>

                        <motion.h2
                          id="festive-ticket-title"
                          className="mt-3 font-display text-[38px] leading-[1.05] text-ink sm:text-[44px]"
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6, duration: 0.7, ease: EASE }}
                        >
                          The Golden Ticket
                        </motion.h2>

                        <motion.p
                          className="mx-auto mt-3 max-w-[330px] text-sm leading-relaxed text-ink/60"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.72, duration: 0.7, ease: EASE }}
                        >
                          Hidden somewhere on this site for the season. Claim it below and
                          we&rsquo;ll be in touch.
                        </motion.p>
                      </div>

                      {/* Perforation */}
                      <div className="relative px-8 sm:px-10">
                        <motion.div
                          className="h-px w-full origin-left border-t border-dashed border-ink/25"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ delay: 0.8, duration: 0.8, ease: EASE }}
                        />
                      </div>

                      {/* Stub */}
                      <div className="px-8 pb-9 pt-7 text-center sm:px-10">
                        <motion.div
                          className="mx-auto flex max-w-[330px] items-center justify-center gap-1 rounded-xl border border-dashed border-ink/25 bg-bone/60 px-4 py-4"
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.9, duration: 0.6, ease: EASE }}
                        >
                          {TICKET_CODE.split("").map((ch, i) => (
                            <motion.span
                              key={`${ch}-${i}`}
                              className="font-display text-[19px] font-semibold tracking-[0.02em] text-ink sm:text-[22px]"
                              initial={{ opacity: 0, y: 14, rotateX: -80 }}
                              animate={{ opacity: 1, y: 0, rotateX: 0 }}
                              transition={{ delay: 1.0 + i * 0.035, duration: 0.5, ease: EASE }}
                            >
                              {ch === "-" ? <span className="px-0.5 text-ink/35">&ndash;</span> : ch}
                            </motion.span>
                          ))}
                        </motion.div>

                        <motion.div
                          className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 1.5, duration: 0.6, ease: EASE }}
                        >
                          <button
                            type="button"
                            onClick={() => setStep("form")}
                            className="btn-dark w-full text-sm sm:w-auto"
                          >
                            <Gift size={15} />
                            Claim your ticket
                          </button>
                          <button type="button" onClick={copy} className="btn-outline w-full text-sm sm:w-auto">
                            {copied ? <Check size={15} /> : <Copy size={15} />}
                            {copied ? "Copied" : "Copy code"}
                          </button>
                        </motion.div>

                        <motion.p
                          className="mt-5 text-[11px] uppercase tracking-[0.2em] text-ink/40"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1.65, duration: 0.6 }}
                        >
                          Valid until {TICKET_EXPIRES}
                        </motion.p>
                      </div>
                    </motion.div>
                  )}

                  {step === "form" && (
                    <motion.div key="form" {...face} transition={{ duration: 0.45, ease: EASE }}>
                      <ClaimForm onSent={() => setStep("sent")} />
                      <div className="px-8 pb-8 sm:px-10">
                        <button
                          type="button"
                          onClick={() => setStep("ticket")}
                          className="w-full text-center text-[12px] text-ink/45 underline-offset-4 transition-colors hover:text-ink/80 hover:underline"
                        >
                          Back to the ticket
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === "sent" && (
                    <motion.div
                      key="sent"
                      {...face}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="px-8 pb-10 pt-12 text-center sm:px-10"
                    >
                      <motion.div
                        className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pine text-bone-light"
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                      >
                        <motion.svg
                          viewBox="0 0 24 24"
                          className="h-8 w-8"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <motion.path
                            d="M4 12.5l5 5L20 6.5"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
                          />
                        </motion.svg>
                      </motion.div>

                      <motion.h2
                        className="mt-6 font-display text-[32px] leading-tight text-ink"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35, duration: 0.6, ease: EASE }}
                      >
                        Your details are with us
                      </motion.h2>
                      <motion.p
                        className="mx-auto mt-3 max-w-[320px] text-sm leading-relaxed text-ink/60"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45, duration: 0.6, ease: EASE }}
                      >
                        We&rsquo;ll verify the account and be in touch. If anything looks off,
                        reach us at hello@citymorehomes.com.
                      </motion.p>
                      <motion.button
                        type="button"
                        onClick={closeTicket}
                        className="btn-dark mt-7 text-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.5 }}
                      >
                        Done
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
