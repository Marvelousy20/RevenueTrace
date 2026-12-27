import { connection } from "next/server";
import { aiStatusPayload } from "@/lib/ai/config";

export async function GET() {
  await connection();
  return Response.json(aiStatusPayload());
}
