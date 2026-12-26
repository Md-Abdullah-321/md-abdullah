import { NextResponse } from "next/server";
import { processContactSubmission } from "@/lib/contact/submit";
import { createPublicClient } from "@/lib/supabase/public";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

interface LeadInput {
  name: string;
  reach: string;
  need: string;
  stage: string;
  timeline: string;
  note: string;
  brief: string;
  systems: string;
}

async function storeNonEmailLead(lead: LeadInput): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return false;

  const row = {
    name: lead.name,
    email: lead.reach,
    company: lead.need || null,
    message: lead.brief,
    systems: lead.systems || null,
    status: "new",
  };

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  try {
    if (serviceKey) {
      const { createClient } = await import("@supabase/supabase-js");
      const admin = createClient(url, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await admin.from("contact_submissions").insert(row);
      if (!error) return true;
      console.warn("[v6-lead] Service-role insert failed:", error.message);
    }

    const { error } = await createPublicClient()
      .from("contact_submissions")
      .insert(row as never);
    if (error) {
      console.warn("[v6-lead] Direct insert unavailable:", error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[v6-lead] Non-email lead could not be stored:", error);
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as
      | Record<string, unknown>
      | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid request." },
        { status: 400 },
      );
    }

    const name = clean(body.name, 100);
    const reach = clean(body.reach, 254);
    const need = clean(body.need, 200);
    const stage = clean(body.stage, 200);
    const timeline = clean(body.timeline, 200);
    const note = clean(body.note, 1000);

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Name is required." },
        { status: 400 },
      );
    }
    if (!reach) {
      return NextResponse.json(
        { ok: false, error: "Contact is required." },
        { status: 400 },
      );
    }

    const brief = [
      "Project Brief for Md Abdullah",
      "Name: " + name,
      "Contact: " + reach,
      "Need: " + (need || "Not specified"),
      "Current Setup: " + (stage || "Not specified"),
      "Timeline: " + (timeline || "Not specified"),
      note ? "Note: " + note : "",
    ]
      .filter(Boolean)
      .join("\n");
    const systems = [need, stage, timeline].filter(Boolean).join(" | ");

    if (EMAIL_RE.test(reach)) {
      const formData = new FormData();
      formData.set("name", name);
      formData.set("email", reach);
      formData.set("company", need);
      formData.set("message", brief);
      formData.set("systems", systems);
      formData.set("website", "");
      const result = await processContactSubmission(formData);
      return NextResponse.json({
        ok: true,
        stored: result.success,
        reason: result.success ? null : result.reason ?? "failed",
      });
    }

    const stored = await storeNonEmailLead({
      name,
      reach,
      need,
      stage,
      timeline,
      note,
      brief,
      systems,
    });
    return NextResponse.json({ ok: true, stored });
  } catch (error) {
    console.error("[v6-lead] Unexpected error:", error);
    return NextResponse.json({ ok: true, stored: false });
  }
}
