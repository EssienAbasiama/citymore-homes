"use client";

import FestiveBar from "./FestiveBar";
import Snowfall from "./Snowfall";
import TicketReveal from "./TicketReveal";
import { useFestive } from "./FestiveProvider";

/**
 * Everything the season adds on top of the site. Mounted once in the root
 * layout; renders nothing at all outside the festive window.
 */
export default function FestiveLayer() {
  const { active } = useFestive();
  if (!active) return null;

  return (
    <>
      <FestiveBar />
      <Snowfall />
      <TicketReveal />
    </>
  );
}
