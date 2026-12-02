import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { ZodError } from "zod";

// Every API route answers with the same JSON shape:
//   success → { success: true,  data: ... }
//   failure → { success: false, error: "Friendly message" }

/** An error that carries an HTTP status code (401, 403, 404, 409, ...). */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function ok(data, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function fail(error, status = 400) {
  return NextResponse.json({ success: false, error }, { status });
}

/** Turns any thrown error into a consistent JSON error response. */
export function handleError(error) {
  if (error instanceof HttpError) return fail(error.message, error.status);
  if (error instanceof ZodError) return fail(error.issues[0]?.message || "Invalid input.", 400);
  if (error instanceof mongoose.Error.ValidationError) {
    return fail(Object.values(error.errors)[0]?.message || "Invalid data.", 400);
  }
  if (error instanceof mongoose.Error.CastError) return fail("Invalid id.", 400);
  if (error?.code === 11000) return fail("That already exists.", 409);

  console.error(error);
  return fail("Something went wrong on our side. Please try again.", 500);
}

/** Reads a JSON request body, answering 400 instead of crashing on bad JSON. */
export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

/** Converts URL query parameters (?a=1&b=2) into a plain object for zod. */
export function readQuery(request) {
  return Object.fromEntries(new URL(request.url).searchParams);
}
