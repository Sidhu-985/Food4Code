"use client";

import { AnimatePresence, motion } from "motion/react";
import { IconCheck, IconLock, IconX } from "@tabler/icons-react";
import { DemoCheckout } from "@/components/payments/DemoCheckout";

const STEPS = [
  { key: "creating", label: "Setting up a secure payment" },
  { key: "checkout", label: "Waiting for you to pay" },
  { key: "verifying", label: "Confirming with the bank" },
];

const VISIBLE = new Set(["creating", "verifying", "success", "failed", "cancelled"]);

// Full-screen, animated progress for online payments. Razorpay's own window covers
// the "checkout" step, so this overlay steps aside while it's open.
export function PaymentOverlay({ step, message, amountLabel, onRetry, onCounter, onClose, demo = null, mode = "razorpay" }) {
  const isDemo = mode === "demo";
  // Real Razorpay draws its own window during "checkout"; demo mode draws ours.
  const showDemoCheckout = step === "checkout" && demo;
  const index = STEPS.findIndex((s) => s.key === step);

  return (
    <AnimatePresence>
      {(VISIBLE.has(step) || showDemoCheckout) && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-ink/50 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-live="polite"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative w-full max-w-sm overflow-hidden rounded-[2rem] bg-white p-7 text-center shadow-2xl"
          >
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-mango via-coral to-berry" />

            {showDemoCheckout ? (
              <DemoCheckout amountLabel={amountLabel} onChoose={(choice) => demo.resolve(choice)} />
            ) : step === "success" ? (
              <SuccessBurst amountLabel={amountLabel} demo={isDemo} />
            ) : step === "failed" || step === "cancelled" ? (
              <Problem step={step} message={message} onRetry={onRetry} onCounter={onCounter} onClose={onClose} />
            ) : (
              <>
                <Spinner />
                <p className="mt-5 font-display text-xl font-bold">
                  {step === "verifying" ? "Almost there…" : "Starting payment…"}
                </p>
                {amountLabel && <p className="mt-1 text-sm text-ink/50">{amountLabel}</p>}
                <ol className="mt-6 space-y-3 text-left">
                  {STEPS.map((s, i) => {
                    const done = i < index;
                    const active = i === index;
                    return (
                      <li key={s.key} className="flex items-center gap-3 text-sm">
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition-colors ${
                            done ? "bg-leaf text-white" : active ? "bg-coral/15 text-coral" : "bg-ink/5 text-ink/30"
                          }`}
                        >
                          {done ? (
                            <IconCheck size={14} />
                          ) : active ? (
                            <motion.span
                              className="h-2 w-2 rounded-full bg-coral"
                              animate={{ scale: [1, 1.6, 1], opacity: [1, 0.5, 1] }}
                              transition={{ duration: 1, repeat: Infinity }}
                            />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          )}
                        </span>
                        <span className={done || active ? "text-ink" : "text-ink/40"}>{s.label}</span>
                      </li>
                    );
                  })}
                </ol>
                <SlowHint />
              </>
            )}

            <p className="mt-6 flex items-center justify-center gap-1 text-[11px] text-ink/40">
              <IconLock size={12} />{" "}
              {isDemo
                ? "Demo mode: simulated payment, no money moves."
                : "Secured by Razorpay. Coconut never sees your card or UPI PIN."}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Spinner() {
  return (
    <div className="relative mx-auto h-20 w-20">
      <motion.div
        className="absolute inset-0 rounded-full border-4 border-coral/15 border-t-coral"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
      />
      <motion.span
        className="absolute inset-0 grid place-items-center text-3xl"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 1.2, repeat: Infinity }}
        aria-hidden
      >
        🥥
      </motion.span>
    </div>
  );
}

// After a few seconds, reassure people on slow connections instead of leaving them guessing.
function SlowHint() {
  return (
    <motion.p
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      transition={{ delay: 6, duration: 0.4 }}
      className="mt-4 rounded-xl bg-cream p-2.5 text-xs text-ink/60"
    >
      Taking a while? Slow connections can need up to 30 seconds. Please don&apos;t close this page.
    </motion.p>
  );
}

function SuccessBurst({ amountLabel, demo }) {
  const dots = Array.from({ length: 12 });
  const colors = ["#FFB627", "#F2542D", "#D9407A", "#14958A", "#2F7D4F"];
  return (
    <div className="py-2">
      <div className="relative mx-auto h-24 w-24">
        {dots.map((_, i) => {
          const angle = (i / dots.length) * Math.PI * 2;
          return (
            <motion.span
              key={i}
              className="absolute left-1/2 top-1/2 h-2.5 w-2.5 rounded-full"
              style={{ background: colors[i % colors.length] }}
              initial={{ x: "-50%", y: "-50%", scale: 0 }}
              animate={{
                x: `calc(-50% + ${Math.cos(angle) * 56}px)`,
                y: `calc(-50% + ${Math.sin(angle) * 56}px)`,
                scale: [0, 1.2, 0],
              }}
              transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
            />
          );
        })}
        <motion.div
          className="absolute inset-0 grid place-items-center rounded-full bg-leaf text-white shadow-lg shadow-leaf/30"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.15, 1] }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <motion.svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="3">
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            />
          </motion.svg>
        </motion.div>
      </div>
      <p className="mt-5 font-display text-2xl font-bold">{demo ? "Demo payment successful" : "Payment successful"}</p>
      {amountLabel && (
        <p className="mt-1 text-sm text-ink/60">
          {amountLabel} {demo ? "paid (simulated, no real money)" : "paid"}
        </p>
      )}
      <p className="mt-2 text-sm text-ink/60">Sending your order to the kitchen…</p>
    </div>
  );
}

function Problem({ step, message, onRetry, onCounter, onClose }) {
  const cancelled = step === "cancelled";
  return (
    <motion.div
      animate={cancelled ? {} : { x: [0, -10, 10, -6, 6, 0] }}
      transition={{ duration: 0.45 }}
      className="py-2"
    >
      <div
        className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${
          cancelled ? "bg-mango/20 text-amber-700" : "bg-red-100 text-red-600"
        }`}
      >
        {cancelled ? <span className="text-3xl">⏸️</span> : <IconX size={36} />}
      </div>
      <p className="mt-5 font-display text-xl font-bold">
        {cancelled ? "Payment not finished" : "Payment didn't go through"}
      </p>
      <p className="mt-2 text-sm text-ink/60">
        {cancelled
          ? "No money was taken. Your order is saved. Pay now or pay at the counter."
          : message || "No money was taken. You can try again or pay at the counter."}
      </p>
      <div className="mt-6 flex flex-col gap-2">
        {onRetry && (
          <button onClick={onRetry} className="rounded-full bg-coral py-3 text-sm font-semibold text-white hover:bg-coral/90">
            Try paying again
          </button>
        )}
        {onCounter && (
          <button onClick={onCounter} className="rounded-full py-3 text-sm font-semibold ring-1 ring-ink/10 hover:bg-cream">
            Pay at the counter instead
          </button>
        )}
        {onClose && (
          <button onClick={onClose} className="py-2 text-xs font-medium text-ink/50 hover:text-ink">
            Close
          </button>
        )}
      </div>
    </motion.div>
  );
}
