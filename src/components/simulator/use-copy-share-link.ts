"use client";

import { useEffect, useState } from "react";
import { notify } from "@/components/feedback/notify";

type CopyShareLinkOptions = {
  resolveUrl: () => Promise<string>;
  successDescription: string;
  errorTitle: string;
  errorDescription: string;
};

export function useCopyShareLink({ resolveUrl, successDescription, errorTitle, errorDescription }: CopyShareLinkOptions) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      // Safari only copies within the click, so the item waits for the address instead.
      const text = resolveUrl().then((url) => new Blob([url], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": text })]);
      setCopied(true);
      notify.success({ title: "Enlace copiado", description: successDescription });
    } catch {
      notify.error({ title: errorTitle, description: errorDescription });
    }
  };

  return { copied, copy };
}
