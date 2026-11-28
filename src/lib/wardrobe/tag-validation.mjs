const maximumTagNameLength = 50;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidTagId(value) {
  return typeof value === "string" && uuidPattern.test(value);
}

export function validateTagName(value) {
  if (typeof value !== "string") {
    return { name: null, error: "Tag name must be text." };
  }

  const name = value.trim();
  if (!name) {
    return { name: null, error: "Enter a tag name." };
  }
  if ([...name].length > maximumTagNameLength) {
    return {
      name: null,
      error: `Tag names must be ${maximumTagNameLength} characters or fewer.`,
    };
  }
  if (/[\u0000-\u001f\u007f]/.test(name)) {
    return { name: null, error: "Tag names cannot contain control characters." };
  }

  return { name, error: null };
}

export function parseTagIds(values) {
  if (!Array.isArray(values)) {
    return { tagIds: null, error: "Tag selections are invalid." };
  }

  const tagIds = [];
  const seen = new Set();
  for (const value of values) {
    if (!isValidTagId(value)) {
      return { tagIds: null, error: "One or more selected tags are invalid." };
    }
    if (seen.has(value)) {
      return { tagIds: null, error: "A tag can only be selected once." };
    }
    seen.add(value);
    tagIds.push(value);
  }

  return { tagIds, error: null };
}
