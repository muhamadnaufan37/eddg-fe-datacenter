import { useEffect } from "react";

const APP_SUFFIX = "SIPANDA Data Center";

export function usePageTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} | ${APP_SUFFIX}` : APP_SUFFIX;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
