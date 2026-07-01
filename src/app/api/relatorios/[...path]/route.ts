import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { resolveReportPath } from "@/lib/report-library";

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".tsv": "text/tab-separated-values; charset=utf-8",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".m4v": "video/x-m4v",
  ".webm": "video/webm",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: parts } = await params;
  const fullPath = resolveReportPath(parts ?? []);
  if (!fullPath) return NextResponse.json({ error: "Caminho invalido." }, { status: 400 });

  try {
    const info = await stat(fullPath);
    if (!info.isFile()) return NextResponse.json({ error: "Arquivo nao encontrado." }, { status: 404 });

    const extension = path.extname(fullPath).toLowerCase();
    const body = await readFile(fullPath);

    return new NextResponse(body, {
      headers: {
        "Content-Type": contentTypes[extension] ?? "application/octet-stream",
        "Content-Length": String(info.size),
      },
    });
  } catch {
    return NextResponse.json({ error: "Arquivo nao encontrado." }, { status: 404 });
  }
}
