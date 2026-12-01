"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { whatsappUrl, VIEWING_MESSAGE } from "@/lib/whatsapp";

const links = [
  { href: "/", label: "Home" },
  // { href: "/properties", label: "Properties" },
  { href: "/projects", label: "Projects" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Every page opens with a dark hero/header (the home Hero or the dark
  // PageHeader), and the navbar is transparent until you scroll — so while it's
  // transparent it needs light text/icons, then switches to dark once it gets
  // its light background on scroll.
  const overHero = !scrolled;
  // The drawer is dark, so its close (X) icon must stay light while open.
  const lightControls = overHero || open;

  return (
    <>
      <motion.header
        initial={{ y: -90 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-[var(--festive-bar-h,0px)] z-50 transition-all duration-500 ease-smooth ${
          scrolled
            ? "bg-bone/85 backdrop-blur-md border-b border-ink/10 py-3"
            : "bg-transparent py-5"
        }`}
      >
        <nav className="container-site flex items-center justify-between">
          <Link href="/" className="relative z-10 flex items-center" aria-label="CITYMORE HOMES home">
            <Image
              src="/citymore-logo.png"
              alt="CITYMORE HOMES LIMITED"
              width={150}
              height={104}
              priority
              className={`w-auto transition-all duration-500 ${
                scrolled ? "h-9" : "h-12"
              }`}
            />
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-9 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`link-wipe text-sm font-medium transition-colors ${
                    overHero
                      ? pathname === l.href
                        ? "text-bone"
                        : "text-bone/75 hover:text-bone"
                      : pathname === l.href
                        ? "text-ink"
                        : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden lg:block">
            <a
              href={whatsappUrl(VIEWING_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${overHero ? "btn-light" : "btn-dark"} text-sm`}
            >
              Book a viewing
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen((v) => !v)}
            className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:hidden ${
              lightControls ? "border-bone/40 text-bone" : "border-ink/20 text-ink"
            }`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 flex flex-col bg-ink text-bone lg:hidden"
          >
            <div className="flex flex-1 flex-col justify-center gap-2 px-8">
              {links.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={l.href}
                    className="block font-display text-5xl leading-tight text-bone/90 hover:text-bone"
                  >
                    {l.label}
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="px-8 pb-12">
              <a
                href={whatsappUrl(VIEWING_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-light block w-full text-center"
              >
                Book a viewing
              </a>
              <p className="mt-6 text-sm text-taupe">hello@citymorehomes.com</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
