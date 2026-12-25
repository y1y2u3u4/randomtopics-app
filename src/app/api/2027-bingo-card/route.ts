import type { NextRequest } from "next/server";
import { goalRequest } from "@/lib/goalCardStore";

export function POST(request: NextRequest) {
  return goalRequest(request, "create");
}
