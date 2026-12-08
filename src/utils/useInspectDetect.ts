import { useEffect, useState } from "react";

export function useInspectDetect() {
  const [isInspectOpen, setIsInspectOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

    const detect = () => {
      try {
        if (isTouchDevice) {
          setIsInspectOpen(false);
          return;
        }

        const widthDiff = window.outerWidth - window.innerWidth;
        const heightDiff = window.outerHeight - window.innerHeight;
        const open = widthDiff > 160 || heightDiff > 160;
        setIsInspectOpen(open);
      } catch {
        // Ignore cross-window inspection errors
      }
    };

    const interval = window.setInterval(detect, 1000);
    window.addEventListener("resize", detect);
    detect();

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("resize", detect);
    };
  }, []);

  return { isInspectOpen };
}

export function renderSensitive(val: unknown, isInspectOpen: boolean) {
  return isInspectOpen ? "[Disamarkan saat inspeksi]" : (val ?? "-");
}
