// Prepare the OpenNext worker bundle for Cloudflare Pages (_worker.js).
// Pages' bundler does not apply nodejs_compat to bare Node imports, so
// rewrite them to node: specifiers and copy wasm/bin modules alongside.
import fs from "node:fs";
import path from "node:path";

const bundledDir = ".open-next/bundled";
const assetsDir = ".open-next/assets";
const modules = [
  "assert", "async_hooks", "buffer", "child_process", "crypto",
  "diagnostics_channel", "dns", "events", "fs", "http", "https", "net",
  "os", "path", "perf_hooks", "process", "querystring", "readline",
  "stream", "string_decoder", "timers", "tls", "url", "util", "vm",
  "worker_threads", "zlib",
];
let code = fs.readFileSync(path.join(bundledDir, "worker.js"), "utf8");
for (const mod of modules) {
  const patterns = [
    new RegExp(`(from\\s*["'])${mod}(["'])`, "g"),
    new RegExp(`(import\\s*["'])${mod}(["'])`, "g"),
    new RegExp(`(import\\(\\s*["'])${mod}(["'])`, "g"),
    new RegExp(`(require\\(\\s*["'])${mod}(["'])`, "g"),
  ];
  for (const re of patterns) {
    code = code.replace(re, `$1node:${mod}$2`);
  }
}
fs.writeFileSync(path.join(assetsDir, "_worker.js"), code);
for (const file of fs.readdirSync(bundledDir)) {
  if (file.endsWith(".wasm") || file.endsWith(".bin")) {
    fs.copyFileSync(path.join(bundledDir, file), path.join(assetsDir, file));
    console.log("copied", file);
  }
}
console.log("pages _worker.js written", code.length);
