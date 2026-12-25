import type { NextRequest } from "next/server";
import { goalRequest } from "@/lib/goalCardStore";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Context) {
  return goalRequest(request, "read", (await params).id);
}

export async function PUT(request: NextRequest, { params }: Context) {
  return goalRequest(request, "update", (await params).id);
}
