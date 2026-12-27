import { legalConfig } from "@/lib/brand";
import { composeContact, validateContact, type ContactPayload } from "@/lib/contact";

export async function POST(request: Request) {
  let payload: ContactPayload;
  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return Response.json({ ok: false, error: "The enquiry could not be read." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return Response.json({ ok: false, error: "The enquiry could not be read." }, { status: 400 });
  }

  if (typeof payload.website === "string" && payload.website.trim()) {
    return Response.json({ ok: true });
  }

  const errors = validateContact(payload);
  if (Object.keys(errors).length > 0) {
    return Response.json({ ok: false, error: "Correct the highlighted fields before submitting.", errors }, { status: 400 });
  }

  const enquiry = composeContact(payload);
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || legalConfig.contactEmail;

  if (!apiKey || !from || !to) {
    return Response.json(
      { ok: false, error: "The enquiry was not sent. Write to the published contact address or try again later." },
      { status: 503 },
    );
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": "ReconvviaContact/1.0",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject: `[Reconvvia] ${enquiry.category}: ${enquiry.subject}`,
        text: enquiry.body,
      }),
    });

    if (!response.ok) {
      return Response.json({ ok: false, error: "The enquiry was not sent. Please try again." }, { status: 502 });
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "The enquiry was not sent. Please try again." }, { status: 502 });
  }
}
