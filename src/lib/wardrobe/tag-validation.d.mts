export function isValidTagId(value: unknown): value is string;
export function validateTagName(value: unknown): {
  name: string | null;
  error: string | null;
};
export function parseTagIds(values: unknown): {
  tagIds: string[] | null;
  error: string | null;
};
