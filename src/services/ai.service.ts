import { getAiProviderStatus } from "@/config/env";
import type { SupportedLanguage } from "@/config/site";
import { getAllPublishedBlogs } from "@/services/blog.service";
import { stripHtml } from "@/lib/utils/format";

export interface AiQueryResult {
  configured: boolean;
  provider: "gemini" | "openai" | null;
  answer?: string;
  citations?: Array<{ title: string; href: string }>;
  error?: string;
}

export async function queryTaxAssistant(params: {
  message: string;
  language: SupportedLanguage;
  articleSlug?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
}): Promise<AiQueryResult> {
  const status = getAiProviderStatus();
  if (!status.configured || !status.provider) {
    return {
      configured: false,
      provider: null,
      error:
        "AI Tax Assistant credentials are not configured on the server. Add GEMINI_API_KEY or OPENAI_API_KEY in .env.local to enable live AI responses.",
    };
  }

  // Pull relevant published TaxPeCharcha articles for grounded context & citations
  const allBlogs = await getAllPublishedBlogs();
  const qWords = params.message
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  let relevantBlogs = allBlogs;
  if (params.articleSlug) {
    const exact = allBlogs.filter((b) => b.slug === params.articleSlug);
    if (exact.length > 0) relevantBlogs = exact;
  } else if (qWords.length > 0) {
    relevantBlogs = allBlogs
      .map((b) => {
        const hay = `${b.title} ${b.excerpt} ${b.categoryName} ${b.tags.join(" ")}`.toLowerCase();
        const hits = qWords.reduce((acc, w) => (hay.includes(w) ? acc + 1 : acc), 0);
        return { blog: b, hits };
      })
      .filter((x) => x.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3)
      .map((x) => x.blog);
  } else {
    relevantBlogs = [];
  }

  const contextSnippets = relevantBlogs
    .map(
      (b) =>
        `Title: ${b.title}\nURL: /blog/${b.slug}\nFY: ${b.financialYear || "N/A"}\nExcerpt: ${b.excerpt}\nSummary: ${stripHtml(b.content).slice(0, 700)}`
    )
    .join("\n\n---\n\n");

  const systemInstruction = `You are the TaxPeCharcha AI Tax Assistant for Indian Income Tax, GST, TDS, and personal finance education.
Rules:
1. Respond in ${params.language === "hi" ? "Hindi (Devanagari script) with clear tax terms" : "clear, structured English"}.
2. Provide educational explanations of Indian tax laws, sections, and procedures.
3. NEVER claim you can file ITRs, GSTR returns, or execute government portal transactions.
4. Always state clearly when something depends on Financial Year, Assessment Year, or case-specific facts, and advise verifying official CBDT/CBIC portals (incometax.gov.in / gst.gov.in) or consulting a Chartered Accountant.
5. Do not fabricate circular numbers or unverified rates; if unsure, explicitly state the uncertainty.
${contextSnippets ? `\nRelevant TaxPeCharcha articles for reference:\n${contextSnippets}` : ""}`;

  const citations = relevantBlogs.map((b) => ({
    title: b.title,
    href: `/blog/${b.slug}`,
  }));

  try {
    if (status.provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY!.trim();
      const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

      const contents = [
        ...(params.history || []).slice(-6).map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: params.message }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: { temperature: 0.3, maxOutputTokens: 1200 },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        return {
          configured: true,
          provider: "gemini",
          error: `AI provider returned ${res.status}: ${errText.slice(0, 200)}`,
        };
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const answer =
        data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      if (!answer) {
        return {
          configured: true,
          provider: "gemini",
          error: "AI provider returned an empty response.",
        };
      }
      return { configured: true, provider: "gemini", answer, citations };
    }

    // OpenAI
    const apiKey = process.env.OPENAI_API_KEY!.trim();
    const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 1200,
        messages: [
          { role: "system", content: systemInstruction },
          ...(params.history || []).slice(-6),
          { role: "user", content: params.message },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        configured: true,
        provider: "openai",
        error: `AI provider returned ${res.status}: ${errText.slice(0, 200)}`,
      };
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const answer = data.choices?.[0]?.message?.content || "";
    if (!answer) {
      return {
        configured: true,
        provider: "openai",
        error: "AI provider returned an empty response.",
      };
    }
    return { configured: true, provider: "openai", answer, citations };
  } catch (error) {
    return {
      configured: true,
      provider: status.provider,
      error: error instanceof Error ? error.message : "Failed to reach AI provider.",
    };
  }
}
