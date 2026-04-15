"use client";

import { useEffect, useRef, useCallback } from "react";

interface UseInactivityTimeoutOptions {
  timeoutMs: number;
  warningMs: number;
  onWarning: () => void;
  onTimeout: () => void;
  enabled?: boolean;
}

export function useInactivityTimeout({
  timeoutMs,
  warningMs,
  onWarning,
  onTimeout,
  enabled = true,
}: UseInactivityTimeoutOptions) {
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const isWarningRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
  }, []);

  const startTimers = useCallback(() => {
    clearTimers();
    isWarningRef.current = false;

    const warningDelay = timeoutMs - warningMs;

    warningTimerRef.current = setTimeout(() => {
      isWarningRef.current = true;
      onWarning();
    }, warningDelay);

    timeoutTimerRef.current = setTimeout(() => {
      onTimeout();
    }, timeoutMs);
  }, [clearTimers, timeoutMs, warningMs, onWarning, onTimeout]);

  const resetTimers = useCallback(() => {
    lastActivityRef.current = Date.now();
    isWarningRef.current = false;
    startTimers();
  }, [startTimers]);

  useEffect(() => {
    if (!enabled) return;

    const THROTTLE_MS = 30_000;

    const handleActivity = () => {
      // Don't reset during warning phase — user must click "Stay Logged In"
      if (isWarningRef.current) return;

      const now = Date.now();
      if (now - lastActivityRef.current < THROTTLE_MS) return;
      lastActivityRef.current = now;
      startTimers();
    };

    const events = ["mousedown", "keydown", "touchstart", "scroll", "mousemove"];
    events.forEach((event) => window.addEventListener(event, handleActivity));

    startTimers();

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, handleActivity)
      );
      clearTimers();
    };
  }, [enabled, startTimers, clearTimers]);

  return { resetTimers };
}
