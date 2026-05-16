"use client";

import React from "react";
import NewsSummaryRenderer from "../organisms/NewsSummarizeRender";

function looksLikeNewsSummary(text: string) {
  if (!text) return false;
  const hasManchetes = /(^|\n)\s*Manchetes\s*(\n|$)/i.test(text);
  const hasResumo = /(^|\n)\s*Resumo Geral\s*(\n|$)/i.test(text);
  const hasDestaques = /(^|\n)\s*Destaques\s*(\n|$)/i.test(text);
  const hasLinks = /(^|\n)\s*Links\s*(\n|$)/i.test(text);

  return (hasManchetes && hasResumo) || (hasDestaques && hasLinks);
}

export default function AssistantMessage({ text }: { text: string }) {
  if (looksLikeNewsSummary(text)) {
    return <NewsSummaryRenderer text={text} />;
  }

  return (
    <div className="whitespace-pre-wrap text-sm text-[#1E4F8A]/80">{text}</div>
  );
}
