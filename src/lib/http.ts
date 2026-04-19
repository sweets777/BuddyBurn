import { NextResponse } from "next/server";

function toJsonSafe<T>(data: T): unknown {
  return JSON.parse(
    JSON.stringify(data, (_key, value) => {
      if (typeof value === "bigint") return value.toString();
      return value;
    }),
  );
}

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(toJsonSafe(data), { status });
}

export function badRequest(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
