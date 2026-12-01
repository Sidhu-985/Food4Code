"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconWifiOff, IconAntennaBars2 } from "@tabler/icons-react";

// Tells people when they're offline or on a slow connection, and switches the site
// into "lite" mode (no heavy animated backgrounds) so pages stay responsive.
export function ConnectionStatus() {
  const [online, setOnline] = useState(true);
  const [slow, setSlow] = useState(false);
  const [dismissedSlow, setDismissedSlow] = useState(false);
  const [backOnline, setBackOnline] = useState(false);

  useEffect(() => {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const readConn = () => {
      const isSlow = Boolean(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")));
      setSlow(isSlow);
      document.documentElement.dataset.lite = isSlow ? "1" : "0";
    };
    let timer;
    const goOnline = () => {
      setOnline(true);
      setBackOnline(true);
      clearTimeout(timer);
      timer = setTimeout(() => setBackOnline(false), 3000);
    };
    const goOffline = () => setOnline(false);

    setOnline(navigator.onLine);
    readConn();
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    conn?.addEventListener?.("change", readConn);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      conn?.removeEventListener?.("change", readConn);
    };
  }, []);

  let banner = null;
  if (!online) {
    banner = {
      key: "offline",
      tone: "bg-ink text-cream",
      icon: <IconWifiOff size={16} />,
      text: "You're offline. Your bag is saved. We'll reconnect automatically.",
    };
  } else if (backOnline) {
    banner = { key: "back", tone: "bg-leaf text-white", icon: "✓", text: "Back online" };
  } else if (slow && !dismissedSlow) {
    banner = {
      key: "slow",
      tone: "bg-mango text-ink",
      icon: <IconAntennaBars2 size={16} />,
      text: "Slow connection. We've switched to a lighter version of the site.",
      dismiss: () => setDismissedSlow(true),
    };
  }

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[4.5rem] z-50 flex justify-center px-4">
      <AnimatePresence>
        {banner && (
          <motion.div
            key={banner.key}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-lg ${banner.tone}`}
          >
            <span aria-hidden>{banner.icon}</span>
            {banner.text}
            {banner.dismiss && (
              <button onClick={banner.dismiss} className="ml-1 rounded-full px-1.5 hover:bg-black/10" aria-label="Dismiss">
                ×
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
