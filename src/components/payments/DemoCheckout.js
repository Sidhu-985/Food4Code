"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { IconBuildingBank, IconCreditCard, IconQrcode } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const METHODS = [
  { key: "upi", label: "UPI", icon: IconQrcode },
  { key: "card", label: "Card", icon: IconCreditCard },
  { key: "bank", label: "Netbanking", icon: IconBuildingBank },
];

// A simulated checkout for showcasing. It never asks for card numbers, UPI IDs or PINs,
// and says plainly that no money moves.
export function DemoCheckout({ amountLabel, onChoose }) {
  const [method, setMethod] = useState("upi");

  return (
    <div className="text-left">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg font-bold">Coconut Pay</p>
        <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700">
          Demo mode
        </span>
      </div>
      <p className="mt-1 text-sm text-ink/50">Amount</p>
      <p className="font-display text-3xl font-bold">{amountLabel}</p>

      <div className="mt-4 rounded-2xl bg-violet-50 p-3 text-xs text-violet-900">
        <strong>No real money moves.</strong> This is a simulated payment for demonstrating Coconut. Don&apos;t enter
        any real card, UPI or bank details anywhere.
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="Payment method">
        {METHODS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            role="tab"
            aria-selected={method === key}
            onClick={() => setMethod(key)}
            className={cn(
              "relative flex flex-col items-center gap-1 rounded-2xl py-3 text-xs font-semibold ring-1 transition",
              method === key ? "text-coral ring-2 ring-coral" : "text-ink/60 ring-ink/10 hover:bg-cream"
            )}
          >
            {method === key && (
              <motion.span layoutId="demo-method" className="absolute inset-0 rounded-2xl bg-coral/5" />
            )}
            <Icon size={20} className="relative" />
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 grid place-items-center rounded-2xl bg-cream p-4 text-center text-sm text-ink/60">
        {method === "upi" ? (
          <>
            <FakeQr />
            <p className="mt-2">In a real payment you&apos;d scan this with any UPI app.</p>
          </>
        ) : method === "card" ? (
          <p className="py-6">In a real payment, Razorpay&apos;s secure form would ask for your card here.</p>
        ) : (
          <p className="py-6">In a real payment you&apos;d pick your bank and log in on its own page.</p>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <button
          onClick={() => onChoose("success")}
          className="rounded-full bg-coral py-3 text-sm font-semibold text-white shadow-lg shadow-coral/25 hover:bg-coral/90"
        >
          Simulate successful payment
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => onChoose("decline")}
            className="flex-1 rounded-full py-2.5 text-xs font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50"
          >
            Simulate a decline
          </button>
          <button
            onClick={() => onChoose("cancel")}
            className="flex-1 rounded-full py-2.5 text-xs font-semibold ring-1 ring-ink/10 hover:bg-cream"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// Decorative, obviously-not-real "QR" pattern with a DEMO stamp (encodes nothing).
function FakeQr() {
  const cells = Array.from({ length: 121 }, (_, i) => ((i * 7919) % 13) % 3 === 0 || i % 11 === 0 || i < 11);
  return (
    <div className="relative">
      <div className="grid h-32 w-32 grid-cols-11 gap-[2px] rounded-xl bg-white p-2 opacity-60">
        {cells.map((on, i) => (
          <span key={i} className={on ? "bg-ink/70" : "bg-transparent"} />
        ))}
      </div>
      <span className="absolute inset-0 grid place-items-center">
        <span className="-rotate-12 rounded-md bg-violet-600 px-2 py-1 text-xs font-black tracking-widest text-white shadow">
          DEMO
        </span>
      </span>
    </div>
  );
}
