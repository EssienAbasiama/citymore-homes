"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { TICKET_CODE } from "@/lib/festive";

// Just the common ones, as a convenience list — the field stays free text so
// nobody is blocked because their bank isn't here.
const BANKS = [
  "Access Bank",
  "Citibank Nigeria",
  "Ecobank Nigeria",
  "Fidelity Bank",
  "First Bank of Nigeria",
  "First City Monument Bank (FCMB)",
  "Globus Bank",
  "Guaranty Trust Bank (GTBank)",
  "Heritage Bank",
  "Keystone Bank",
  "Kuda Microfinance Bank",
  "Moniepoint MFB",
  "Opay",
  "Palmpay",
  "Polaris Bank",
  "Providus Bank",
  "Stanbic IBTC Bank",
  "Standard Chartered Bank",
  "Sterling Bank",
  "SunTrust Bank",
  "Union Bank of Nigeria",
  "United Bank for Africa (UBA)",
  "Unity Bank",
  "Wema Bank",
  "Zenith Bank",
];

const field =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/35 outline-none transition-colors focus:border-ink/50";

export default function ClaimForm({ onSent }) {
  const [bank, setBank] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [beneficiary, setBeneficiary] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [status, setStatus] = useState("idle"); // idle | sending
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!bank.trim() || !beneficiary.trim() || !accountNumber.trim()) {
      setError("Please fill in all three fields.");
      return;
    }
    if (!/^\d{10}$/.test(accountNumber.trim())) {
      setError("An account number is 10 digits.");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/festive-claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bank: bank.trim(),
          accountNumber: accountNumber.trim(),
          beneficiary: beneficiary.trim(),
          code: TICKET_CODE,
          company,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Couldn't send your details. Please try again.");
        setStatus("idle");
        return;
      }
      onSent?.();
    } catch {
      setError("Network problem. Please try again.");
      setStatus("idle");
    }
  };

  const sending = status === "sending";

  return (
    <form onSubmit={submit} className="px-8 pb-8 pt-7 text-left sm:px-10" noValidate>
      <p className="eyebrow text-holly">Claim your ticket</p>
      <h3 className="mt-2 font-display text-[26px] leading-tight text-ink">
        Where should we send it?
      </h3>
      <p className="mt-2 text-[13px] leading-relaxed text-ink/55">
        Give us the account to pay into. Make sure the name matches the account
        exactly, or your bank will reject the transfer.
      </p>

      <div className="mt-5 space-y-3">
        <div>
          <label htmlFor="claim-bank" className="mb-1.5 block text-xs font-medium text-ink/70">
            Name of bank
          </label>
          <input
            id="claim-bank"
            list="claim-bank-list"
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className={field}
            placeholder="e.g. Guaranty Trust Bank (GTBank)"
            autoComplete="off"
            disabled={sending}
            required
          />
          <datalist id="claim-bank-list">
            {BANKS.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="claim-account" className="mb-1.5 block text-xs font-medium text-ink/70">
            Account number
          </label>
          <input
            id="claim-account"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
            className={`${field} font-mono tracking-[0.12em]`}
            placeholder="10 digits"
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
            disabled={sending}
            required
          />
        </div>

        <div>
          <label htmlFor="claim-name" className="mb-1.5 block text-xs font-medium text-ink/70">
            Beneficiary name
          </label>
          <input
            id="claim-name"
            value={beneficiary}
            onChange={(e) => setBeneficiary(e.target.value)}
            className={field}
            placeholder="Exactly as it appears on the account"
            autoComplete="off"
            disabled={sending}
            required
          />
        </div>

        {/* Honeypot — hidden from people, catnip for bots. */}
        <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
          <label htmlFor="claim-company">Company</label>
          <input
            id="claim-company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-[13px] font-medium text-holly">
          {error}
        </p>
      )}

      <button type="submit" disabled={sending} className="btn-dark mt-5 w-full text-sm disabled:opacity-60">
        {sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        {sending ? "Sending…" : "Send my details"}
      </button>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-ink/40">
        Your details go straight to CITYMORE Homes by email and are used only to
        pay out this ticket. We will never ask for your PIN, OTP or password.
      </p>
    </form>
  );
}
