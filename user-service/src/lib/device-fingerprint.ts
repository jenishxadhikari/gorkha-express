import crypto from "node:crypto";
import type { Request } from "express";

export function deviceFingerprint(req: Request) {
  const ip = req.ip || "";
  const accept = req.headers["accept"] || "";
  const userAgent = req.headers["user-agent"] || "";

  const rawId = `${ip}:${accept}:${userAgent}`;

  return crypto.createHash("sha256").update(rawId).digest("hex");
}
