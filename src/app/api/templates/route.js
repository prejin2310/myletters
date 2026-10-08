import { NextResponse } from "next/server";
import { getTemplateMetadata, listTemplateMetadata } from "@/lib/server/templateMetadata";

export async function GET(request) {
  try {
    const templateId = request.nextUrl.searchParams.get("templateId");
    const data = templateId ? await getTemplateMetadata(templateId, { publicOnly: true }) : await listTemplateMetadata({ publicOnly: true });
    return NextResponse.json(data);
  } catch (error) { return NextResponse.json({ error: error.message || "Unable to load templates." }, { status: 500 }); }
}
