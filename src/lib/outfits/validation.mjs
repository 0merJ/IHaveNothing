const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function codePointLength(value) {
  return [...value].length;
}

function validateIdArray(value, label, maximum) {
  if (!Array.isArray(value) || value.length > maximum) {
    return { value: null, error: `${label} selections are invalid.` };
  }
  if (
    value.some((id) => typeof id !== "string" || !uuidPattern.test(id)) ||
    new Set(value).size !== value.length
  ) {
    return { value: null, error: `${label} selections are invalid.` };
  }
  return { value, error: null };
}

export function isValidOutfitId(value) {
  return typeof value === "string" && uuidPattern.test(value);
}

export function validateOutfitPayload(value) {
  if (!isRecord(value)) {
    return { payload: null, error: "Send outfit details as a JSON object." };
  }

  if (typeof value.name !== "string") {
    return { payload: null, error: "Enter an outfit name." };
  }
  const name = value.name.trim();
  if (!name || codePointLength(name) > 100) {
    return {
      payload: null,
      error: "Outfit names must be between 1 and 100 characters.",
    };
  }

  if (
    value.description !== undefined &&
    value.description !== null &&
    typeof value.description !== "string"
  ) {
    return { payload: null, error: "Outfit description is invalid." };
  }
  const description =
    typeof value.description === "string" ? value.description.trim() : "";
  if (codePointLength(description) > 2000) {
    return {
      payload: null,
      error: "Outfit descriptions must be 2000 characters or fewer.",
    };
  }

  const itemIds = validateIdArray(value.clothingItemIds, "Clothing item", 500);
  if (itemIds.error) {
    return { payload: null, error: itemIds.error };
  }
  const tagIds = validateIdArray(value.tagIds, "Outfit tag", 100);
  if (tagIds.error) {
    return { payload: null, error: tagIds.error };
  }

  return {
    payload: {
      name,
      description: description || null,
      clothingItemIds: itemIds.value,
      tagIds: tagIds.value,
    },
    error: null,
  };
}

export function validateOutfitListFilters(searchParams) {
  const query = searchParams.get("q")?.trim() ?? "";
  const sort = searchParams.get("sort") ?? "recent";
  const offsetText = searchParams.get("offset") ?? "0";
  const tagIdsText = searchParams.getAll("tag");
  if (query.length > 100) {
    return { filters: null, error: "Search text must be 100 characters or fewer." };
  }
  if (sort !== "recent" && sort !== "name") {
    return { filters: null, error: "Outfit sort selection is invalid." };
  }
  if (!/^(0|[1-9]\d*)$/.test(offsetText)) {
    return { filters: null, error: "Outfit page selection is invalid." };
  }
  const offset = Number(offsetText);
  if (!Number.isSafeInteger(offset) || offset > 100000) {
    return { filters: null, error: "Outfit page selection is invalid." };
  }
  if (
    tagIdsText.length > 100 ||
    tagIdsText.some((id) => !isValidOutfitId(id)) ||
    new Set(tagIdsText).size !== tagIdsText.length
  ) {
    return { filters: null, error: "Outfit tag filters are invalid." };
  }
  return {
    filters: { query, sort, offset, tagIds: tagIdsText },
    error: null,
  };
}
