"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  STORAGE_FOUND,
  festiveOverride,
  isFestiveSeason,
  pickTicketSpot,
  ticketSpotOverride,
} from "@/lib/festive";

const FestiveContext = createContext({
  active: false,
  found: false,
  open: false,
  spot: null,
  openTicket: () => {},
  closeTicket: () => {},
});

export function useFestive() {
  return useContext(FestiveContext);
}

export default function FestiveProvider({ children }) {
  // Starts false on both server and client so the first paint matches the
  // server HTML; the real check runs after mount.
  const [active, setActive] = useState(false);
  const [found, setFound] = useState(false);
  const [open, setOpen] = useState(false);
  // Null until mount: picking during render would differ between the server
  // HTML and the client and React would throw a hydration mismatch.
  const [spot, setSpot] = useState(null);

  useEffect(() => {
    const override = festiveOverride();
    setActive(override === null ? isFestiveSeason() : override);

    // Drawn once per app mount, so every refresh or return visit hides the
    // ticket somewhere else. It survives in-app navigation on purpose —
    // otherwise it would jump away while someone was walking the site.
    const previewing = override !== null;
    const forced = previewing ? ticketSpotOverride() : null;
    const chosen = forced || pickTicketSpot();
    setSpot(chosen);

    // While previewing, say where it went — hunting blind to test the reveal
    // is nobody's idea of a good time. Silent for real visitors.
    if (previewing) {
      console.info(
        `[festive] ticket is hiding at: ${chosen}${forced ? " (pinned via ?ticket=)" : ""}`,
      );
    }

    try {
      setFound(window.localStorage.getItem(STORAGE_FOUND) === "1");
    } catch {
      // Private browsing can throw on access — the hunt still works, the
      // ticket just won't be remembered between visits.
    }
  }, []);

  const openTicket = useCallback(() => {
    setOpen(true);
    setFound(true);
    try {
      window.localStorage.setItem(STORAGE_FOUND, "1");
    } catch {
      /* ignore */
    }
  }, []);

  const closeTicket = useCallback(() => setOpen(false), []);

  // Lock the page behind the modal. Lenis drives scrolling, and it reads
  // body overflow, so this stops both it and a plain scrollbar.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const value = useMemo(
    () => ({ active, found, open, spot, openTicket, closeTicket }),
    [active, found, open, spot, openTicket, closeTicket]
  );

  return <FestiveContext.Provider value={value}>{children}</FestiveContext.Provider>;
}
