export function canRemoveUnreferencedImage(referenceError, referenceCount) {
  return referenceError === null && referenceCount === 0;
}

export function formatSafeCleanupError(error) {
  if (!error || typeof error !== "object") {
    return JSON.stringify({ message: "Unknown database error." });
  }

  const diagnostic = {};
  if (typeof error.code === "string" && error.code.length <= 32) {
    diagnostic.code = error.code;
  }
  if (Number.isInteger(error.status)) {
    diagnostic.status = error.status;
  }
  if (typeof error.message === "string" && error.message.trim()) {
    diagnostic.message = error.message
      .replace(/\beyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, "[redacted-jwt]")
      .replace(/\bsb_(?:secret|publishable)_[A-Za-z0-9_-]+/g, "[redacted-api-key]")
      .replace(/[\r\n\t]/g, " ")
      .slice(0, 300);
  }

  return JSON.stringify(
    Object.keys(diagnostic).length > 0
      ? diagnostic
      : { message: "Database error contained no safe diagnostic fields." },
  );
}
