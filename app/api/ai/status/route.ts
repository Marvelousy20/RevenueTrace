export async function GET() {
  const live = Boolean(process.env.AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim());
  return Response.json({
    available: live,
    mode: live ? "live-ai" : "rule-based",
    label: live ? "Live AI analysis is configured." : "Rule-based fallback is active because no AI credentials are configured.",
  });
}
