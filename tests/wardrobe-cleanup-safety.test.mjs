import assert from "node:assert/strict";
import test from "node:test";
import {
  canRemoveUnreferencedImage,
  formatSafeCleanupError,
} from "../src/lib/wardrobe/cleanup-safety.mjs";

test("cleanup is allowed only after a successful zero-reference count", () => {
  assert.equal(canRemoveUnreferencedImage(null, 0), true);
  assert.equal(canRemoveUnreferencedImage(null, 1), false);
  assert.equal(canRemoveUnreferencedImage(null, null), false);
  assert.equal(canRemoveUnreferencedImage({ code: "42501" }, 0), false);
});

test("cleanup diagnostics retain safe database fields and omit details", () => {
  const diagnostic = JSON.parse(
    formatSafeCleanupError({
      code: "42501",
      status: 403,
      message: "permission denied for table clothing_items",
      details: "sensitive row data",
      hint: "sensitive hint",
    }),
  );

  assert.deepEqual(diagnostic, {
    code: "42501",
    status: 403,
    message: "permission denied for table clothing_items",
  });
  assert.doesNotMatch(
    formatSafeCleanupError({ message: "invalid eyJabc.def.ghi and sb_secret_value" }),
    /eyJabc|sb_secret_value/,
  );
});
