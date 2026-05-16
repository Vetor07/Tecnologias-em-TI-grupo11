"use client";

import React from "react";
import {
  Newspaper,
  Pin,
  Flame,
  Wallpaper,
  Paperclip,
  ExternalLink,
} from "lucide-react";

type Headline = {
  title: string;
  description?: string;
};

type ImageItem = {
  title: string;
  image?: string;
};

type ParsedSummary = {
  headlines: Headline[];
  generalSummaryLines: string[];
  highlights: string[];
  images: ImageItem[];
  links: string[];
};

type JsonHeadline = {
  title: string;
  summary: string;
  url: string;
  image: string | null;
};

type NewsSummaryJson = {
  headlines: JsonHeadline[];
  generalSummary: string[];
  highlights: string[];
};

function cleanLine(s: string) {
  return s.replace(/\r/g, "").trim();
}

function isUrl(s: string) {
  return /^https?:\/\/\S+$/i.test(s.trim());
}

function stripCodeFences(s: string) {
  const trimmed = (s ?? "").trim();
  const m = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return m ? m[1].trim() : trimmed;
}

function tryParseSummaryJson(raw: string): NewsSummaryJson | null {
  try {
    const cleaned = stripCodeFences(raw);

    if (!cleaned.startsWith("{")) return null;

    const data = JSON.parse(cleaned);
    if (!data || typeof data !== "object") return null;
    if (!Array.isArray((data as any).headlines)) return null;

    const headlines: JsonHeadline[] = (data as any).headlines.map((h: any) => ({
      title: typeof h?.title === "string" ? h.title : "",
      summary: typeof h?.summary === "string" ? h.summary : "",
      url: typeof h?.url === "string" ? h.url : "",
      image: typeof h?.image === "string" ? h.image : null,
    }));

    const generalSummary: string[] = Array.isArray((data as any).generalSummary)
      ? (data as any).generalSummary.filter((x: any) => typeof x === "string")
      : [];

    const highlights: string[] = Array.isArray((data as any).highlights)
      ? (data as any).highlights.filter((x: any) => typeof x === "string")
      : [];

    return { headlines, generalSummary, highlights };
  } catch {
    return null;
  }
}

export function parseGeminiNewsSummary(raw: string): ParsedSummary {
  const text = raw ?? "";
  const lines = text.split("\n").map(cleanLine);

  const result: ParsedSummary = {
    headlines: [],
    generalSummaryLines: [],
    highlights: [],
    images: [],
    links: [],
  };

  const idxManchetes = lines.findIndex((l) => /^manchetes$/i.test(l));
  const idxResumoGeral = lines.findIndex((l) => /^resumo geral$/i.test(l));
  const idxDestaques = lines.findIndex((l) => /^destaques$/i.test(l));
  const idxImagens = lines.findIndex((l) => /imagens/i.test(l));
  const idxLinks = lines.findIndex((l) => /^links$/i.test(l));

  function sectionSlice(startIdx: number, endIdx: number) {
    if (startIdx < 0) return [];
    const start = startIdx + 1;
    const end = endIdx > startIdx ? endIdx : lines.length;
    return lines
      .slice(start, end)
      .filter((l) => l.length > 0 && !/^━+$/.test(l));
  }

  const manchetesBlock = sectionSlice(
    idxManchetes,
    [idxResumoGeral, idxDestaques, idxImagens, idxLinks]
      .filter((x) => x >= 0)
      .sort((a, b) => a - b)[0] ?? -1,
  );

  for (let i = 0; i < manchetesBlock.length; i++) {
    const l = manchetesBlock[i];

    if (l.startsWith("•")) {
      const title = cleanLine(l.replace(/^•\s*/, ""));
      const next = manchetesBlock[i + 1]
        ? cleanLine(manchetesBlock[i + 1])
        : "";
      const description = next && !next.startsWith("•") ? next : undefined;

      result.headlines.push({ title, description });
    }
  }

  const resumoBlock = sectionSlice(
    idxResumoGeral,
    [idxDestaques, idxImagens, idxLinks]
      .filter((x) => x >= 0)
      .sort((a, b) => a - b)[0] ?? -1,
  );

  result.generalSummaryLines = resumoBlock.filter(
    (l) => l.length > 0 && !l.startsWith("•"),
  );

  const destaquesBlock = sectionSlice(
    idxDestaques,
    [idxImagens, idxLinks].filter((x) => x >= 0).sort((a, b) => a - b)[0] ?? -1,
  );

  result.highlights = destaquesBlock
    .filter((l) => l.startsWith("•"))
    .map((l) => cleanLine(l.replace(/^•\s*/, "")));

  const imagensBlock = sectionSlice(idxImagens, idxLinks);
  let current: Partial<ImageItem> | null = null;

  for (const l of imagensBlock) {
    const numMatch = l.match(/^(\d+)\.$/);
    if (numMatch) {
      if (current?.title)
        result.images.push({ title: current.title, image: current.image });
      current = {};
      continue;
    }

    if (/^título\s*:/i.test(l)) {
      current = current ?? {};
      current.title = cleanLine(l.replace(/^título\s*:\s*/i, ""));
      continue;
    }

    if (/^imagem\s*:/i.test(l)) {
      current = current ?? {};
      const imgValue = cleanLine(l.replace(/^imagem\s*:\s*/i, ""));
      current.image = /não disponível/i.test(imgValue) ? undefined : imgValue;
      continue;
    }
  }

  if (current?.title)
    result.images.push({ title: current.title, image: current.image });

  const linksBlock = sectionSlice(idxLinks, -1);
  result.links = linksBlock
    .filter((l) => l.startsWith("•"))
    .map((l) => cleanLine(l.replace(/^•\s*/, "")))
    .filter((u) => isUrl(u));

  return result;
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {/* Ícone */}
      <div className="flex items-center justify-center text-[#1E4F8A]">
        {icon}
      </div>

      {/* Texto */}
      <div className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#1E4F8A] whitespace-nowrap">
        {children}
      </div>

      {/* Linha decorativa */}
      <div className="h-px flex-1 bg-gradient-to-r from-[#1E4F8A]/20 via-[#1E4F8A]/10 to-transparent" />
    </div>
  );
}

function ExternalA({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={
        className ??
        "text-[#1E4F8A] font-medium hover:underline underline-offset-4 break-words"
      }
    >
      {children}
    </a>
  );
}

function RemoteImage({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

function ImageCard({ item }: { item: ImageItem }) {
  const hasImage = !!item.image && isUrl(item.image);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1E4F8A]/10 bg-white/70">
      <div className="relative w-full aspect-[16/9] bg-[#1E4F8A]/5">
        {hasImage ? (
          <RemoteImage src={item.image as string} alt={item.title} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-[#1E4F8A]/60">
            Imagem não disponível
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="text-sm font-medium text-[#1E4F8A] line-clamp-2">
          {item.title}
        </div>
      </div>
    </div>
  );
}

function HeadlineJsonCard({ h }: { h: JsonHeadline }) {
  const hasImage = !!h.image && isUrl(h.image);
  const hasUrl = !!h.url && isUrl(h.url);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#1E4F8A]/10 bg-white/70">
      <div className="relative w-full aspect-[16/9] bg-[#1E4F8A]/5">
        {hasImage ? (
          <RemoteImage src={h.image as string} alt={h.title || "Notícia"} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-[#1E4F8A]/60">
            Imagem não disponível
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="text-sm font-semibold text-[#1E4F8A]">
          {h.title || "Sem título"}
        </div>

        {h.summary ? (
          <div className="mt-1 text-sm text-[#1E4F8A]/70 line-clamp-3">
            {h.summary}
          </div>
        ) : null}

        {hasUrl ? (
          <div className="mt-3">
            <ExternalA
              href={h.url}
              className="inline-flex items-center gap-2 rounded-xl border border-[#1E4F8A]/15 bg-white/70 px-3 py-2 text-sm text-[#1E4F8A] hover:bg-white transition"
            >
              Ler notícia
              <ExternalLink className="h-4 w-4 opacity-70" />
            </ExternalA>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function NewsSummaryRenderer({ text }: { text: string }) {
  const parsedJson = React.useMemo(() => tryParseSummaryJson(text), [text]);

  if (parsedJson) {
    const links = parsedJson.headlines
      .map((h) => h.url)
      .filter((u) => typeof u === "string" && isUrl(u));

    const images: ImageItem[] = parsedJson.headlines.map((h) => ({
      title: h.title || "Sem título",
      image: h.image ?? undefined,
    }));

    return (
      <div className="space-y-6">
        {/* Manchetes */}
        <section className="space-y-3">
          <SectionTitle icon={<Newspaper className="h-5 w-5" />}>
            Manchetes
          </SectionTitle>

          {parsedJson.headlines.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {parsedJson.headlines.map((h, idx) => (
                <HeadlineJsonCard key={`${h.title}-${idx}`} h={h} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4 text-sm text-[#1E4F8A]/70">
              Nenhuma notícia foi encontrada.
            </div>
          )}
        </section>

        {/* Resumo Geral */}
        {parsedJson.generalSummary.length > 0 && (
          <section className="space-y-3">
            <SectionTitle icon={<Pin className="h-5 w-5" />}>
              Resumo geral
            </SectionTitle>
            <div className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4 text-sm text-[#1E4F8A]/80 space-y-1">
              {parsedJson.generalSummary.map((l, idx) => (
                <div key={idx}>{l}</div>
              ))}
            </div>
          </section>
        )}

        {/* Destaques */}
        {parsedJson.highlights.length > 0 && (
          <section className="space-y-3">
            <SectionTitle icon={<Flame className="h-5 w-5" />}>
              Destaques
            </SectionTitle>
            <div className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4">
              <ul className="list-disc pl-5 text-sm text-[#1E4F8A]/80 space-y-1">
                {parsedJson.highlights.map((d, idx) => (
                  <li key={idx}>{d}</li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Imagens (extraídas das manchetes JSON) */}
        {images.some((i) => !!i.image) && (
          <section className="space-y-3">
            <SectionTitle icon={<Wallpaper className="h-5 w-5" />}>
              Imagens
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {images.map((img, idx) => (
                <ImageCard key={`${img.title}-${idx}`} item={img} />
              ))}
            </div>
          </section>
        )}

        {/* Links (extraídos das manchetes JSON) */}
        {links.length > 0 && (
          <section className="space-y-3">
            <SectionTitle icon={<Paperclip className="h-5 w-5" />}>
              Links
            </SectionTitle>
            <div className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4 space-y-2 text-sm">
              {links.map((u, idx) => (
                <div key={`${u}-${idx}`} className="flex items-start gap-2">
                  <span className="mt-[2px] text-[#1E4F8A]/70">•</span>
                  <ExternalA href={u}>{u}</ExternalA>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  const parsed = React.useMemo(() => parseGeminiNewsSummary(text), [text]);

  const hasAnything =
    parsed.headlines.length ||
    parsed.generalSummaryLines.length ||
    parsed.highlights.length ||
    parsed.images.length ||
    parsed.links.length;

  if (!hasAnything) {
    return (
      <div className="whitespace-pre-wrap text-sm text-[#1E4F8A]/80">
        {text}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Manchetes */}
      {parsed.headlines.length > 0 && (
        <section className="space-y-3">
          <SectionTitle icon={<Newspaper className="h-5 w-5" />}>
            Manchetes
          </SectionTitle>

          <div className="space-y-3">
            {parsed.headlines.map((h, idx) => (
              <div
                key={`${h.title}-${idx}`}
                className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4"
              >
                <div className="text-sm font-semibold text-[#1E4F8A]">
                  {h.title}
                </div>
                {h.description && (
                  <div className="mt-1 text-sm text-[#1E4F8A]/70 line-clamp-2">
                    {h.description}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Resumo Geral */}
      {parsed.generalSummaryLines.length > 0 && (
        <section className="space-y-3">
          <SectionTitle icon={<Pin className="h-5 w-5" />}>
            Resumo geral
          </SectionTitle>
          <div className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4 text-sm text-[#1E4F8A]/80 space-y-1">
            {parsed.generalSummaryLines.map((l, idx) => (
              <div key={idx}>{l}</div>
            ))}
          </div>
        </section>
      )}

      {/* Destaques */}
      {parsed.highlights.length > 0 && (
        <section className="space-y-3">
          <SectionTitle icon={<Flame className="h-5 w-5" />}>
            Destaques
          </SectionTitle>
          <div className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4">
            <ul className="list-disc pl-5 text-sm text-[#1E4F8A]/80 space-y-1">
              {parsed.highlights.map((d, idx) => (
                <li key={idx}>{d}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Imagens */}
      {parsed.images.length > 0 && (
        <section className="space-y-3">
          <SectionTitle icon={<Wallpaper className="h-5 w-5" />}>
            Imagens
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {parsed.images.map((img, idx) => (
              <ImageCard key={`${img.title}-${idx}`} item={img} />
            ))}
          </div>
        </section>
      )}

      {/* Links */}
      {parsed.links.length > 0 && (
        <section className="space-y-3">
          <SectionTitle icon={<Paperclip className="h-5 w-5" />}>
            Fontes
          </SectionTitle>
          <div className="rounded-2xl border border-[#1E4F8A]/10 bg-white/70 p-4 space-y-2 text-sm">
            {parsed.links.map((u, idx) => (
              <div key={`${u}-${idx}`} className="flex items-start gap-2">
                <span className="mt-[2px] text-[#1E4F8A]/70">•</span>
                <ExternalA href={u}>{u}</ExternalA>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
