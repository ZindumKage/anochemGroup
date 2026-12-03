#!/usr/bin/env node
// Step 3: restructure only. Moves files into feature modules with `git mv`, rewrites relative imports,
// and removes two unused files. No behaviour changes. Run from the backend root (where package.json is).
//
//   node restructure.mjs --dry   # show the plan, change nothing
//   node restructure.mjs         # do it
import { execSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const DRY = process.argv.includes("--dry");
const SRC = "src";

// old path -> new path, relative to src/, without ".ts". Anything not listed stays where it is.
const MOVES = {
  "controllers/authController": "modules/auth/auth.controller",
  "controllers/tokenControllers": "modules/auth/token.controller",
  "routes/authRoutes": "modules/auth/auth.routes",
  "models/admin": "modules/auth/admin.model",

  "controllers/productControllers": "modules/products/products.controller",
  "routes/productRoutes": "modules/products/products.routes",
  "routes/adminProductRoutes": "modules/products/products.admin.routes",
  "models/products": "modules/products/product.model",

  "controllers/contactController": "modules/contact/contact.controller",
  "routes/contactRoutes": "modules/contact/contact.routes",
  "models/contact": "modules/contact/contact.model",
  "utils/sendEmail": "modules/contact/contact.email",

  "middleware/cache": "common/middleware/cache",
  "middleware/sanitize": "common/middleware/sanitize",
  "middleware/upload": "common/middleware/upload",
  "middleware/verifyAuth": "common/middleware/verifyAuth",

  "utils/pagination": "common/utils/pagination",
  "utils/slugHelper": "common/utils/slug",

  "types/decodedToken": "common/types/decodedToken",
  "types/express.d": "common/types/express.d",
};
const UNUSED = ["utils/slugGenerator", "utils/cloudinaryHelper"]; // deleted only if nothing imports them

const sh = (cmd) => execSync(cmd, { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();
const die = (msg) => { console.error(`\nStopped: ${msg}`); process.exit(1); };
const posix = path.posix;

// ---------- safety checks ----------
if (!fs.existsSync("package.json") || !fs.existsSync(SRC)) die("run this from the backend root (package.json and src/ must be here).");
try { sh("git rev-parse --is-inside-work-tree"); } catch { die("this folder is not a git repository."); }
if (sh("git status --porcelain")) die("you have uncommitted changes. Commit or stash them first, so you can undo this with git restore.");
console.log(`Branch: ${sh("git branch --show-current") || "(detached)"}  ${DRY ? "[dry run]" : ""}`);

// ---------- plan ----------
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith(".ts")) files.push(path.relative(SRC, p).split(path.sep).join("/").replace(/\.ts$/, ""));
  }
})(SRC);

const oldToNew = (old) => MOVES[old] ?? old;
const newToOld = Object.fromEntries(files.map((f) => [oldToNew(f), f]));

for (const k of Object.keys(MOVES)) if (!files.includes(k)) console.warn(`  warning: src/${k}.ts not found, skipping`);
const moves = files.filter((f) => MOVES[f]);

// unused files: delete only if no import resolves to them
const specRe = /(\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s*)(['"])(\.{1,2}\/[^'"]*)\2/gm;
const read = (rel) => fs.readFileSync(path.join(SRC, rel + ".ts"), "utf8");
const referenced = new Set();
for (const f of files) {
  for (const m of read(f).matchAll(specRe)) referenced.add(posix.normalize(posix.join(posix.dirname(f), m[3])));
}
const toDelete = UNUSED.filter((u) => files.includes(u) && !referenced.has(u));
UNUSED.filter((u) => referenced.has(u)).forEach((u) => console.warn(`  warning: src/${u}.ts is still imported, not deleting`));

console.log(`\nWill move ${moves.length} files and delete ${toDelete.length}:`);
moves.forEach((f) => console.log(`  src/${f}.ts -> src/${MOVES[f]}.ts`));
toDelete.forEach((f) => console.log(`  delete src/${f}.ts`));
if (DRY) { console.log("\nDry run only. Nothing changed."); process.exit(0); }

// ---------- move ----------
for (const f of moves) {
  fs.mkdirSync(path.join(SRC, posix.dirname(MOVES[f])), { recursive: true });
  sh(`git mv "${SRC}/${f}.ts" "${SRC}/${MOVES[f]}.ts"`);
}
toDelete.forEach((f) => sh(`git rm -q "${SRC}/${f}.ts"`));

// ---------- rewrite relative imports ----------
let rewritten = 0;
for (const f of files) {
  if (toDelete.includes(f)) continue;
  const newRel = oldToNew(f);
  const file = path.join(SRC, newRel + ".ts");
  const before = fs.readFileSync(file, "utf8");
  const after = before.replace(specRe, (all, pre, q, spec) => {
    const oldTarget = posix.normalize(posix.join(posix.dirname(f), spec));
    const newTarget = oldToNew(oldTarget);
    let rel = posix.relative(posix.dirname(newRel), newTarget);
    if (!rel.startsWith(".")) rel = "./" + rel;
    return rel === spec ? all : `${pre}${q}${rel}${q}`;
  });
  if (after !== before) { fs.writeFileSync(file, after); rewritten++; }
}
console.log(`\nRewrote imports in ${rewritten} files.`);

// path.join(__dirname, "../../uploads") depends on folder depth; use the working directory like middleware/upload.ts
for (const f of files) {
  const file = path.join(SRC, oldToNew(f) + ".ts");
  if (!fs.existsSync(file)) continue;
  const s = fs.readFileSync(file, "utf8");
  const fixed = s.replace(/path\.join\(__dirname,\s*["']\.\.\/\.\.\/uploads["']\)/g, 'path.join(process.cwd(), "uploads")');
  if (fixed !== s) { fs.writeFileSync(file, fixed); console.log(`Fixed uploads path in src/${oldToNew(f)}.ts`); }
}

// ---------- verify ----------
console.log("\nType-checking (npx tsc --noEmit)...");
const tsc = spawnSync("npx", ["tsc", "--noEmit"], { stdio: "inherit", shell: process.platform === "win32" });
console.log(tsc.status === 0
  ? "\nDone. It type-checks. Run `npm run dev`, try a few endpoints, then commit as \"restructure only\"."
  : "\nThe type-check reported errors (above). Nothing is committed: fix them, or undo everything with `git reset --hard` (safe: the tree was clean when you started).");
