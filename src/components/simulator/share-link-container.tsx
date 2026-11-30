"use client";

import { withScenarioParam } from "@/lib/scenario/address";
import { shortenScenario } from "@/lib/short-links/actions";
import { ShareLink } from "./share-link";
import { useCopyShareLink } from "./use-copy-share-link";

// FR-10: copies a short link to the scenario, or the full address if it cannot get one.
export function ShareLinkContainer({ brokenLink, scenarioParam }: { brokenLink: boolean; scenarioParam: string | null }) {
  const { copied, copy } = useCopyShareLink({
    resolveUrl: async () => {
      const id = scenarioParam ? await shortenScenario(scenarioParam).catch(() => null) : null;
      return id ? new URL(`/l/${id}`, window.location.origin).href : withScenarioParam(window.location.href, scenarioParam);
    },
    successDescription: "Quien lo abra verá esta misma simulación.",
    errorTitle: "No se ha podido copiar",
    errorDescription: "Copia la dirección desde la barra del navegador.",
  });
  return <ShareLink brokenLink={brokenLink} copied={copied} onCopy={copy} />;
}
