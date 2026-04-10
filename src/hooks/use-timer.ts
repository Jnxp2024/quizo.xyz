"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export function useTimer(durationMs: number, onExpire: () => void) {
  const [timeLeftMs, setTimeLeftMs] = useState(durationMs);
  const [isRunning, setIsRunning] = useState(false);
  const startTimeRef = useRef<number>(0);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const start = useCallback(() => {
    setTimeLeftMs(durationMs);
    startTimeRef.current = Date.now();
    setIsRunning(true);
  }, [durationMs]);

  const stop = useCallback(() => {
    setIsRunning(false);
    return durationMs - timeLeftMs;
  }, [durationMs, timeLeftMs]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setTimeLeftMs(durationMs);
  }, [durationMs]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, durationMs - elapsed);
      setTimeLeftMs(remaining);

      if (remaining <= 0) {
        setIsRunning(false);
        clearInterval(interval);
        onExpireRef.current();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isRunning, durationMs]);

  return {
    timeLeftMs,
    timeLeftSeconds: Math.ceil(timeLeftMs / 1000),
    progress: timeLeftMs / durationMs,
    isRunning,
    start,
    stop,
    reset,
    elapsedMs: durationMs - timeLeftMs,
  };
}
