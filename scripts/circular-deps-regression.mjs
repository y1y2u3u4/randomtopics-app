// Prevent circular module dependencies under src/ that can trigger SSR/Turbopack
// Temporal Dead Zone (TDZ) ReferenceErrors during module evaluation.
// Run: node scripts/circular-deps-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import ts from "typescript";

const root = resolve(import.meta.dirname, "..");
const srcDir = resolve(root, "src");

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

const RESOLVE_EXTS = [
  "",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  "/index.ts",
  "/index.tsx",
  "/index.js",
];

function resolveLocalSpecifier(fromFile, specifier) {
  let base;
  if (specifier.startsWith("@/")) {
    base = join(srcDir, specifier.slice(2));
  } else if (specifier.startsWith(".")) {
    base = resolve(dirname(fromFile), specifier);
  } else {
    return null;
  }

  for (const ext of RESOLVE_EXTS) {
    const candidate = base + ext;
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function isTypeOnlyImport(node) {
  const clause = node.importClause;
  if (!clause) return false;
  if (clause.isTypeOnly) return true;
  if (!clause.name && clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
    return (
      clause.namedBindings.elements.length > 0 &&
      clause.namedBindings.elements.every((el) => el.isTypeOnly)
    );
  }
  return false;
}

function isTypeOnlyExport(node) {
  if (node.isTypeOnly) return true;
  if (node.exportClause && ts.isNamedExports(node.exportClause)) {
    return (
      node.exportClause.elements.length > 0 &&
      node.exportClause.elements.every((el) => el.isTypeOnly)
    );
  }
  return false;
}

function findStronglyConnectedComponents(graph) {
  let index = 0;
  const indices = new Map();
  const lowlink = new Map();
  const stack = [];
  const onStack = new Set();
  const sccs = [];

  function strongConnect(node) {
    indices.set(node, index);
    lowlink.set(node, index);
    index += 1;
    stack.push(node);
    onStack.add(node);

    for (const next of graph.get(node) ?? []) {
      if (!indices.has(next)) {
        strongConnect(next);
        lowlink.set(node, Math.min(lowlink.get(node), lowlink.get(next)));
      } else if (onStack.has(next)) {
        lowlink.set(node, Math.min(lowlink.get(node), indices.get(next)));
      }
    }

    if (lowlink.get(node) === indices.get(node)) {
      const comp = [];
      let member;
      do {
        member = stack.pop();
        onStack.delete(member);
        comp.push(member);
      } while (member !== node);
      if (comp.length > 1 || (graph.get(node) ?? []).includes(node)) {
        sccs.push(comp);
      }
    }
  }

  for (const node of graph.keys()) {
    if (!indices.has(node)) strongConnect(node);
  }
  return sccs;
}

function findSampleCycle(component, graph) {
  const allowed = new Set(component);
  const start = [...component].sort()[0];
  const visited = new Set([start]);
  const parent = new Map();
  const queue = [start];

  while (queue.length > 0) {
    const cur = queue.shift();
    for (const next of graph.get(cur) ?? []) {
      if (!allowed.has(next)) continue;
      if (next === start) {
        const path = [start];
        let node = cur;
        while (node !== undefined && node !== start) {
          path.push(node);
          node = parent.get(node);
        }
        path.push(start);
        return path.reverse().map((p) => relative(root, p));
      }
      if (!visited.has(next)) {
        visited.add(next);
        parent.set(next, cur);
        queue.push(next);
      }
    }
  }
  return component.map((p) => relative(root, p)).sort();
}

const files = walk(srcDir).sort();
const valueGraph = new Map();
const allGraph = new Map();

for (const file of files) {
  const source = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const valueDeps = new Set();
  const allDeps = new Set();

  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const target = resolveLocalSpecifier(file, node.moduleSpecifier.text);
      if (target) {
        allDeps.add(target);
        if (!isTypeOnlyImport(node)) valueDeps.add(target);
      }
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const target = resolveLocalSpecifier(file, node.moduleSpecifier.text);
      if (target) {
        allDeps.add(target);
        if (!isTypeOnlyExport(node)) valueDeps.add(target);
      }
    } else if (ts.isCallExpression(node)) {
      const isDynamicImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      const isRequire =
        ts.isIdentifier(node.expression) && node.expression.text === "require";
      if (
        (isDynamicImport || isRequire) &&
        node.arguments.length === 1 &&
        ts.isStringLiteral(node.arguments[0])
      ) {
        const target = resolveLocalSpecifier(file, node.arguments[0].text);
        if (target) {
          allDeps.add(target);
          valueDeps.add(target);
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sf);
  valueGraph.set(file, [...valueDeps]);
  allGraph.set(file, [...allDeps]);
}

const valueCycles = findStronglyConnectedComponents(valueGraph).map((comp) =>
  findSampleCycle(comp, valueGraph).join(" -> "),
);
const allCycles = findStronglyConnectedComponents(allGraph).map((comp) =>
  findSampleCycle(comp, allGraph).join(" -> "),
);

assert.equal(
  valueCycles.length,
  0,
  `Runtime circular value dependencies detected in src/ (TDZ risk):\n- ${valueCycles.join("\n- ")}`,
);
assert.equal(
  allCycles.length,
  0,
  `Circular module dependencies detected in src/:\n- ${allCycles.join("\n- ")}`,
);

console.log(
  `PASS circular-deps-regression: ${files.length} files scanned under src/, 0 runtime cycles, 0 total import cycles.`,
);
