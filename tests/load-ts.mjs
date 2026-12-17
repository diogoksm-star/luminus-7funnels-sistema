import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
export function loadTs(file, mocks = {}) {
  const source = fs.readFileSync(file, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loaded = { exports: {} };
  vm.runInNewContext(outputText, {
    module: loaded, exports: loaded.exports,
    require: (name) => name in mocks ? mocks[name] : require(name),
    process, crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob, URL,
  }, { filename: file });
  return loaded.exports;
}
