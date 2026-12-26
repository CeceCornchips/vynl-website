"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EASE } from "@/lib/animations";
import { getVisitSource } from "@/lib/visit-source";
import { cn } from "@/lib/utils";
import { PetalButton } from "../ui/Buttons";
import { inputBoxClass } from "./Forms";
import { isEmail } from "@/lib/spam-guard";

const GENERIC_ERROR = "Something went wrong. Please try again.";

type Status = "idle" | "loading" | "success" | "duplicate" | "error" | "invalid";

export function SupplyNotifyForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState(GENERIC_ERROR);
  // Bot checks: a hidden field people never fill, and how long the form was
  // open before it was sent (bots fill and send it instantly).
  const [company, setCompany] = useState("");
  const mountedAt = useRef(0);
  useEffect(() => { mountedAt.current = Date.now(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isEmail(email)) {
      setStatus("invalid");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          type: "supply",
          source: getVisitSource(),
          company,
          elapsedMs: mountedAt.current ? Date.now() - mountedAt.current : undefined,
        }),
      });
      if (res.status === 409) { setStatus("duplicate"); return; }
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMessage(data.error ?? GENERIC_ERROR);
        setStatus("error");
        return;
      }
      setStatus("success");
      setEmail("");
    } catch {
      setErrorMessage(GENERIC_ERROR);
      setStatus("error");
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex flex-col items-center gap-3 py-6"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              className="text-vynl-rose"
            >
              <circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1" />
              <path
                d="M8.5 14l4 4 7-8"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="square"
              />
            </svg>
            <p className="text-sm font-sans text-vynl-gray-300">
              You&apos;re on the list! We&apos;ll be in touch.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="flex flex-col gap-2 w-full"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col sm:flex-row gap-3 w-full"
            >
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
                <label htmlFor="supply-hp">Leave this empty</label>
                <input id="supply-hp" type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <label htmlFor="supply-email" className="sr-only">
                Email address
              </label>
              <input
                id="supply-email"
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (status === "invalid") setStatus("idle"); }}
                placeholder="your@email.com"
                disabled={status === "loading"}
                className={cn(inputBoxClass, "flex-1", status === "invalid" && "border-red-400")}
              />
              <PetalButton type="submit" disabled={status === "loading"} className="shrink-0">
                {status === "loading" ? (
                  <span className="inline-flex items-center gap-2">
                    <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.3" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                    </svg>
                    Saving
                  </span>
                ) : (
                  "Notify Me"
                )}
              </PetalButton>
            </form>

            {status === "invalid" && (
              <p className="text-xs font-sans text-red-400 text-center sm:text-left">
                Please enter a valid email address.
              </p>
            )}
            {status === "duplicate" && (
              <p className="text-xs font-sans text-vynl-rose text-center sm:text-left">
                You&apos;re already on the list!
              </p>
            )}
            {status === "error" && (
              <p className="text-xs font-sans text-red-400 text-center sm:text-left">
                {errorMessage}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
