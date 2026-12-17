import test from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

const auth = loadTs("src/lib/auth.ts");
const { proxy } = loadTs("src/proxy.ts", {
  "@/lib/auth": auth,
  "next/server": { NextResponse: {
    next: () => ({ kind: "next" }), redirect: (url) => ({ kind: "redirect", url }),
  } },
});
function request(host, path, token) {
  const url = `http://${host}${path}`;
  return { url, nextUrl: new URL(url), cookies: { get: () => token ? { value: token } : undefined } };
}
test("protected paths require auth for localhost and external hosts in every environment", async () => {
  const original = process.env.NODE_ENV;
  try {
    for (const env of ["production", "development", "test"]) {
      process.env.NODE_ENV = env;
      for (const host of ["localhost", "127.0.0.1", "luminus.com.br"]) {
        for (const path of ["/entregas", "/dashboard", "/clientes/id"]) {
          const result = await proxy(request(host, path));
          assert.equal(result.kind, "redirect");
          assert.equal(result.url.pathname, "/login");
          assert.equal(result.url.searchParams.get("from"), path);
        }
      }
    }
  } finally {
    if (original === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = original;
  }
});
test("valid signed sessions pass; tampered tokens fail; public routes stay open", async () => {
  const token = await auth.createSession("test-team");
  assert.equal((await proxy(request("localhost", "/entregas", token))).kind, "next");
  assert.equal((await proxy(request("localhost", "/entregas", token + "invalid"))).kind, "redirect");
  assert.equal((await proxy(request("luminus.com.br", "/servicos"))).kind, "next");
});
