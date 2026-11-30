"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { STORAGE_BAR_DISMISSED } from "@/lib/festive";

const BAR_HEIGHT = 44;

/* A sprig of pine, drawn rather than imported so it inherits currentColor. */
function Sprig({ className = "" }) {
  const needles = [];
  for (let i = 0; i < 7; i += 1) {
    const x = 3 + i * 3;
    const y = 12 - i * 1.25;
    needles.push(
      <line key={`u${i}`} x1={x} y1={y} x2={x + 2.6} y2={y - 4.4} />,
      <line key={`d${i}`} x1={x} y1={y} x2={x + 2.6} y2={y + 4.4} />
    );
  }
  return (
    <svg
      viewBox="0 0 26 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 13.6 L23 5.4" />
      {needles}
      <circle cx="9" cy="16.5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="14" cy="18" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function FestiveBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(STORAGE_BAR_DISMISSED) === "1";
    } catch {
      /* ignore */
    }
    setShow(!dismissed);
  }, []);

  // The navbar is fixed to the top, so it has to move down by exactly the
  // height of this bar while it is up. globals.css defaults the variable to 0.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--festive-bar-h", show ? `${BAR_HEIGHT}px` : "0px");
    return () => root.style.setProperty("--festive-bar-h", "0px");
  }, [show]);

  const dismiss = () => {
    setShow(false);
    try {
      window.localStorage.setItem(STORAGE_BAR_DISMISSED, "1");
    } catch {
      /* ignore */
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: -BAR_HEIGHT }}
          animate={{ y: 0 }}
          exit={{ y: -BAR_HEIGHT }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: BAR_HEIGHT }}
          className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center bg-holly px-12 text-bone-light"
        >
          <p className="flex items-center gap-2.5 text-center text-[11px] font-medium uppercase tracking-[0.18em] sm:text-xs sm:tracking-[0.24em]">
            <Sprig className="hidden h-4 w-4 shrink-0 text-gold sm:block" />
            <span>
              Season&rsquo;s greetings &mdash;{" "}
              <span className="text-gold">a golden ticket is hidden on this site.</span>{" "}
              <span className="hidden sm:inline">Find it.</span>
            </span>
            <Sprig className="hidden h-4 w-4 shrink-0 -scale-x-100 text-gold sm:block" />
          </p>

          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss the seasonal notice"
            className="absolute right-3 flex h-7 w-7 items-center justify-center rounded-full text-bone-light/70 transition-colors hover:bg-bone-light/10 hover:text-bone-light"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
