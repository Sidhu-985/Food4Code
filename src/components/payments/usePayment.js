"use client";

import { useCallback, useRef, useState } from "react";

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let scriptPromise;

// Loads Razorpay Checkout once. Generous timeout for slow connections.
function loadCheckout(timeoutMs = 20000) {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = CHECKOUT_SRC;
    s.async = true;
    const timer = setTimeout(() => {
      scriptPromise = null;
      reject(new Error("The payment page is taking too long to load. Check your connection and try again."));
    }, timeoutMs);
    s.onload = () => {
      clearTimeout(timer);
      resolve();
    };
    s.onerror = () => {
      clearTimeout(timer);
      scriptPromise = null;
      s.remove();
      reject(new Error("Couldn't load the payment page. Check your connection and try again."));
    };
    document.body.appendChild(s);
  });
  return scriptPromise;
}

async function postJson(url, body, timeoutMs = 20000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || `Something went wrong (${res.status}).`);
    return json;
  } catch (e) {
    if (e.name === "AbortError") throw new Error("Your connection timed out. Please try again.");
    if (e instanceof TypeError) throw new Error("You seem to be offline. Reconnect and try again.");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// mode: "razorpay" (real payments) | "demo" (labelled simulation, no money moves).
// step: idle | creating | checkout | verifying | success | failed | cancelled
export function usePayment(mode = "razorpay") {
  const [step, setStep] = useState("idle");
  const [message, setMessage] = useState("");
  // Demo mode renders its own checkout sheet; this holds the callback it answers with.
  const [demo, setDemo] = useState(null);
  const busy = useRef(false);

  const reset = useCallback(() => {
    setStep("idle");
    setMessage("");
  }, []);

  const payDemo = useCallback(async (orderId) => {
    await sleep(800);
    const choice = await new Promise((resolve) => {
      setDemo({ resolve });
      setStep("checkout");
    });
    setDemo(null);
    if (choice === "cancel") {
      setStep("cancelled");
      return "cancelled";
    }
    setStep("verifying");
    const started = Date.now();
    await postJson("/api/payments/demo/pay", { orderId, outcome: choice });
    await sleep(Math.max(0, 1400 - (Date.now() - started))); // let the animation breathe
    setStep("success");
    return "paid";
  }, []);

  // Resolves to "paid" | "cancelled" | "failed". Never throws.
  const pay = useCallback(async (orderId) => {
    if (busy.current) return "failed";
    busy.current = true;
    setMessage("");
    setStep("creating");
    try {
      if (mode === "demo") return await payDemo(orderId);
      const [, session] = await Promise.all([loadCheckout(), postJson("/api/payments/razorpay/order", { orderId })]);

      const outcome = await new Promise((resolve) => {
        let settled = false;
        const done = (v) => {
          if (!settled) {
            settled = true;
            resolve(v);
          }
        };
        const rzp = new window.Razorpay({
          key: session.keyId,
          amount: session.amount,
          currency: session.currency,
          name: "Coconut",
          description: session.description,
          order_id: session.razorpayOrderId,
          prefill: session.prefill,
          theme: { color: "#F2542D" },
          retry: { enabled: true, max_count: 3 },
          modal: {
            ondismiss: () => done({ kind: "cancelled" }),
            confirm_close: true,
          },
          handler: (resp) => done({ kind: "paid", resp }),
        });
        rzp.on("payment.failed", (resp) => {
          // Razorpay lets the user retry inside its window; remember the reason in case they give up.
          setMessage(resp?.error?.description || "The payment didn't go through.");
        });
        setStep("checkout");
        rzp.open();
      });

      if (outcome.kind === "cancelled") {
        setStep("cancelled");
        return "cancelled";
      }

      setStep("verifying");
      await postJson("/api/payments/razorpay/verify", { orderId, ...outcome.resp }, 30000);
      setStep("success");
      return "paid";
    } catch (e) {
      setMessage(e.message || "The payment didn't go through.");
      setStep("failed");
      return "failed";
    } finally {
      busy.current = false;
    }
  }, [mode, payDemo]);

  return { step, message, pay, reset, demo, mode };
}
