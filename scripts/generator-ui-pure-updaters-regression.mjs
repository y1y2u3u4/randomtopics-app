import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const path = "src/components/generators/GeneratorUI.tsx";
const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
const pureMethods = new Set(["filter", "includes", "join", "map", "slice"]);
const setters = new Set();
const violations = [];

function collectSetters(node) {
  if (ts.isVariableDeclaration(node) && ts.isArrayBindingPattern(node.name) &&
      node.initializer && ts.isCallExpression(node.initializer) &&
      node.initializer.expression.getText(source) === "useState") {
    const setter = node.name.elements[1];
    if (setter && ts.isBindingElement(setter) && ts.isIdentifier(setter.name)) {
      setters.add(setter.name.text);
    }
  }
  ts.forEachChild(node, collectSetters);
}

function checkUpdater(node, setter) {
  if (ts.isCallExpression(node)) {
    const callee = node.expression;
    // Updaters here only need read-only array and string operations.
    if (!ts.isPropertyAccessExpression(callee) || !pureMethods.has(callee.name.text)) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
      violations.push(`${path}:${line + 1}: ${setter} updater calls ${callee.getText(source)}`);
    }
  }
  ts.forEachChild(node, (child) => checkUpdater(child, setter));
}

function visit(node) {
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && setters.has(node.expression.text)) {
    for (const argument of node.arguments) {
      if (ts.isArrowFunction(argument) || ts.isFunctionExpression(argument)) {
        checkUpdater(argument.body, node.expression.text);
      }
    }
  }
  ts.forEachChild(node, visit);
}

collectSetters(source);
assert.ok(setters.size > 0, "Expected to find React state setters in GeneratorUI.");
visit(source);
assert.equal(violations.length, 0, `GeneratorUI state updaters must be pure:\n${violations.join("\n")}`);
console.log("PASS GeneratorUI state updaters contain only read-only calls.");
