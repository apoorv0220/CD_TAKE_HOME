import { NextResponse } from "next/server";

import { getShortlist } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const row = getShortlist(params.id);

  if (!row) {
    return NextResponse.json({ error: "Shortlist not found" }, { status: 404 });
  }

  return NextResponse.json(row);
}
