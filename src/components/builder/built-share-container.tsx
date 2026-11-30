"use client";

import { ShareLink } from "@/components/simulator/share-link";
import { useCopyShareLink } from "@/components/simulator/use-copy-share-link";
import { shareBuilt } from "@/lib/builder/actions";

export async function builtShortUrl(id: string) {
  const link = await shareBuilt(id);
  if (!link) throw new Error("No short link");
  return new URL(`/l/${link}`, window.location.origin).href;
}

export function BuiltShareContainer({ id }: { id: string }) {
  const { copied, copy } = useCopyShareLink({
    resolveUrl: () => builtShortUrl(id),
    successDescription: "Quien lo abra verá estas elecciones tal como están ahora.",
    errorTitle: "No se ha podido crear el enlace",
    errorDescription: "Vuelve a intentarlo dentro de un rato.",
  });
  return <ShareLink brokenLink={false} copied={copied} onCopy={copy} />;
}
