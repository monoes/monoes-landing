"use client";

import { useEffect, useRef, useState } from "react";
import { turnstileSiteKey } from "@/lib/turnstile";

type TurnstileApi = {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile missing")));
    script.onerror = () => {
      script.remove();
      reject(new Error("Turnstile blocked"));
    };
    document.head.append(script);
  }).catch((error) => {
    loading = null; // the next form can try again
    throw error;
  });
  return loading;
}

/**
 * The "are you human" check. `onToken` gets a token, or null when there is none (yet, or any more).
 * A token works once: change this component's `key` after a submit to get a fresh one.
 */
export function Turnstile({ onToken }: { onToken: (token: string | null) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let id: string | undefined;
    let gone = false;
    onToken(null);
    loadTurnstile()
      .then((api) => {
        if (gone || !box.current) return;
        id = api.render(box.current, {
          sitekey: turnstileSiteKey(window.location.hostname),
          theme: "light",
          size: "flexible",
          callback: (token: string) => {
            setFailed(false);
            onToken(token);
          },
          "expired-callback": () => onToken(null),
          "error-callback": () => {
            onToken(null);
            setFailed(true);
            return true;
          },
        });
      })
      .catch(() => {
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
      if (id) window.turnstile?.remove(id);
    };
  }, [onToken]);

  return (
    <div>
      <div ref={box} className="min-h-[65px]" />
      {failed && (
        <p role="alert" className="mt-1 text-sm text-red-700">
          The security check couldn&apos;t load. Turn off any ad blocker for this page and reload it.
        </p>
      )}
    </div>
  );
}
