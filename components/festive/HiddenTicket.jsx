"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useFestive } from "./FestiveProvider";

/**
 * The thing people are hunting for.
 *
 * Drop it anywhere inside a `relative` parent, give it an id from
 * TICKET_SPOTS and position it with `className`. Only the one spot drawn for
 * this page load renders, so the ticket moves on every refresh. It renders
 * nothing outside the festive window either, so the page goes back to normal
 * on its own in January.
 *
 * It is a real <button> with a label: findable by keyboard and screen reader
 * on purpose — a hunt that locks out those visitors is just a broken link.
 */
export default function HiddenTicket({ spot, className = "" }) {
  const { active, found, openTicket, spot: chosen } = useFestive();
  const reduce = useReducedMotion();

  if (!active || chosen !== spot) return null;

  return (
    <motion.button
      type="button"
      onClick={openTicket}
      aria-label={found ? "Open the golden ticket you found" : "A hidden golden ticket — open it"}
      title={found ? "Your golden ticket" : undefined}
      className={`group absolute z-20 flex h-9 w-9 items-center justify-center rounded-full outline-none ${className}`}
      initial={false}
      // Faint enough to be missed at a glance, bright enough to be FOUND —
      // at 0.14 it vanished entirely against the hero photograph.
      animate={
        reduce
          ? { opacity: found ? 0.95 : 0.55 }
          : { opacity: found ? [0.9, 1, 0.9] : [0.4, 0.9, 0.4], scale: found ? 1 : [1, 1.12, 1] }
      }
      transition={
        reduce
          ? { duration: 0.2 }
          : { duration: found ? 2.6 : 4.2, repeat: Infinity, ease: "easeInOut" }
      }
      whileHover={{ opacity: 1, scale: 1.35 }}
      whileFocus={{ opacity: 1, scale: 1.35 }}
      whileTap={{ scale: 0.92 }}
    >
      {/* A soft halo it always carries: over photography a bare 18px mark has
          nothing to separate it from the picture behind. */}
      <span className="pointer-events-none absolute inset-0 rounded-full bg-gold/30 opacity-70 blur-[10px] transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
      {/* A ticket, not a star — people are told to look for a golden ticket,
          so the mark should be the thing they were told to find. The notched
          silhouette is what reads at this size; the perforation slots are cut
          out with evenodd. */}
      <svg
        viewBox="0 0 24 24"
        className="relative h-[19px] w-[19px] text-gold drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z
             M13.65 7.6a.65.65 0 0 0-1.3 0v1.7a.65.65 0 0 0 1.3 0Z
             M13.65 11.15a.65.65 0 0 0-1.3 0v1.7a.65.65 0 0 0 1.3 0Z
             M13.65 14.7a.65.65 0 0 0-1.3 0v1.7a.65.65 0 0 0 1.3 0Z"
          fill="currentColor"
        />
      </svg>
    </motion.button>
  );
}
