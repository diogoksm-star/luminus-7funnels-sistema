import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

// Rotas internas protegidas. A zona pública (/, /servicos, /diogo, /aplicar)
// permanece aberta.
const PROTECTED = [
  "/dashboard",
  "/marca",
  "/ofertas",
  "/conteudo",
  "/processos",
  "/documentos",
  "/operacional",
  "/crm",
  "/clientes",
  "/projetos",
  "/entregas",
  "/financeiro",
  "/midia",
  "/relatorios",
];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isProtected = PROTECTED.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (session) return NextResponse.next();

  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/marca/:path*",
    "/ofertas/:path*",
    "/conteudo/:path*",
    "/processos/:path*",
    "/documentos/:path*",
    "/operacional/:path*",
    "/crm/:path*",
    "/clientes/:path*",
    "/projetos/:path*",
    "/entregas/:path*",
    "/financeiro/:path*",
    "/midia/:path*",
    "/relatorios/:path*",
  ],
};
