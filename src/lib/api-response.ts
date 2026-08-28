import { NextResponse } from "next/server";

export type ApiError = {
  code: string;
  message: string;
  field?: string;
};

export function ok<T>(data: T, meta: Record<string, unknown> | null = null) {
  return NextResponse.json({ data, error: null, meta });
}

export function fail(
  code: string,
  message: string,
  status: number,
  field?: string,
) {
  const error: ApiError = { code, message };
  if (field) error.field = field;
  return NextResponse.json({ data: null, error, meta: null }, { status });
}
