import { ruleBasedAssist } from "@/lib/ai/fallback";
import { allowAiRequest } from "@/lib/ai/rate-limit";
import { validateAssistRequest, validateAssistResponse, type AiAssistRequest } from "@/lib/ai/schema";

const TIMEOUT_MS = 12_000;

export async function GET() {
  return Response.json({
    available: Boolean(apiKey()),
    mode: apiKey() ? "live-ai" : "rule-based",
  });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowAiRequest(ip)) {
    return Response.json({ ok: false, error: "Too many analysis requests. Try again later." }, { status: 429 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false, error: "The analysis request could not be read." }, { status: 400 });
  }

  const parsed = validateAssistRequest(payload);
  if (!parsed.ok) return Response.json({ ok: false, error: parsed.error }, { status: 400 });

  const key = apiKey();
  if (!key) {
    return Response.json({ ok: true, result: ruleBasedAssist(parsed.value) });
  }

  try {
    const live = await callLiveModel(parsed.value, key);
    if (!live) {
      return Response.json({
        ok: true,
        result: {
          ...ruleBasedAssist(parsed.value),
          limitations: [
            "The live AI service did not return a valid structured response.",
            ...ruleBasedAssist(parsed.value).limitations,
          ],
        },
      });
    }
    return Response.json({ ok: true, result: live });
  } catch {
    return Response.json({
      ok: true,
      result: {
        ...ruleBasedAssist(parsed.value),
        limitations: ["The live AI service timed out or failed.", ...ruleBasedAssist(parsed.value).limitations],
      },
    });
  }
}

function apiKey(): string {
  return process.env.AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
}

async function callLiveModel(request: AiAssistRequest, key: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(process.env.AI_API_URL?.trim() || "https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL?.trim() || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You assist revenue reconciliation. Use only the supplied records and metrics. Never invent invoices, payments, balances or amounts. Do not classify unresolved discrepancies as confirmed debt. Return JSON with title, summary, findings, recommendations and limitations.",
          },
          { role: "user", content: JSON.stringify(request) },
        ],
      }),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const content = body.choices?.[0]?.message?.content;
    if (!content) return null;
    return validateAssistResponse(JSON.parse(content) as unknown, request.task, "live-ai");
  } finally {
    clearTimeout(timer);
  }
}
