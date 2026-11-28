"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ActionButton,
  Icon,
  Modal,
  TagChip,
} from "@/components/wardrobe-ui";
import type { WardrobeTag } from "@/lib/wardrobe/types";

type TagResponse = {
  tag?: WardrobeTag;
  error?: string;
};

function sortedTags(tags: WardrobeTag[]): WardrobeTag[] {
  return [...tags].sort((first, second) => first.name.localeCompare(second.name));
}

export function TagManager({
  initialTags,
  onTagsChanged,
  apiBase = "/api/wardrobe/tags",
  tagKind = "clothing",
}: {
  initialTags: WardrobeTag[];
  onTagsChanged: (tags: WardrobeTag[]) => void;
  apiBase?: string;
  tagKind?: "clothing" | "outfit";
}) {
  const router = useRouter();
  const [tags, setTags] = useState(initialTags);
  const [isOpen, setIsOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function updateTags(nextTags: WardrobeTag[]) {
    const sorted = sortedTags(nextTags);
    setTags(sorted);
    onTagsChanged(sorted);
    router.refresh();
  }

  async function submitTagMutation(
    url: string,
    method: "POST" | "PATCH" | "DELETE",
    body?: { name: string },
  ): Promise<TagResponse> {
    const response = await fetch(url, {
      method,
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });

    let result: TagResponse;
    try {
      result = (await response.json()) as TagResponse;
    } catch {
      throw new Error("The server returned an unreadable response.");
    }

    if (!response.ok) {
      throw new Error(result.error ?? "The tag could not be saved.");
    }
    return result;
  }

  async function createTag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setErrorMessage(null);
    setIsSaving(true);
    try {
      const { tag } = await submitTagMutation(apiBase, "POST", {
        name: newName,
      });
      if (!tag) {
        throw new Error("The server returned no tag.");
      }
      updateTags([...tags, tag]);
      setNewName("");
      setMessage(`“${tag.name}” is ready to use.`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "The tag could not be created.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function renameTag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId) {
      return;
    }
    setMessage(null);
    setErrorMessage(null);
    setIsSaving(true);
    try {
      const { tag } = await submitTagMutation(
        `${apiBase}/${editingId}`,
        "PATCH",
        { name: editingName },
      );
      if (!tag) {
        throw new Error("The server returned no tag.");
      }
      updateTags(tags.map((current) => current.id === tag.id ? tag : current));
      setEditingId(null);
      setMessage("Tag renamed.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "The tag could not be renamed.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteTag(tag: WardrobeTag) {
    setMessage(null);
    setErrorMessage(null);
    setIsSaving(true);
    try {
      await submitTagMutation(`${apiBase}/${tag.id}`, "DELETE");
      updateTags(tags.filter((current) => current.id !== tag.id));
      setDeleteId(null);
      setMessage(`“${tag.name}” and its item links were removed.`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "The tag could not be deleted.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <ActionButton
        icon="edit"
        onClick={() => {
          setIsOpen(true);
          setMessage(null);
          setErrorMessage(null);
        }}
        variant="secondary"
      >
        Manage tags
      </ActionButton>

      {isOpen ? (
        <Modal
          description={`Create and organise reusable ${tagKind} tags. Deleting a tag removes its links, not the ${tagKind === "outfit" ? "outfits" : "clothing"}.`}
          eyebrow={tagKind === "outfit" ? "Outfit organisation" : "Wardrobe organisation"}
          onClose={() => {
            if (!isSaving) {
              setIsOpen(false);
              setEditingId(null);
              setDeleteId(null);
            }
          }}
          title="Manage tags"
        >
          <form className="mt-5 flex gap-2" onSubmit={createTag}>
            <label className="sr-only" htmlFor="new-wardrobe-tag">
              New tag name
            </label>
            <input
              autoComplete="off"
              className="focus-ring min-h-11 min-w-0 flex-1 border border-[var(--line)] bg-white/70 px-3 text-sm outline-none"
              id="new-wardrobe-tag"
              maxLength={50}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="Create a tag"
              value={newName}
            />
            <ActionButton disabled={isSaving || !newName.trim()} type="submit">
              Create
            </ActionButton>
          </form>

          {errorMessage ? (
            <p className="mt-3 text-sm text-red-800" role="alert">
              {errorMessage}
            </p>
          ) : null}
          {message ? (
            <p className="mt-3 text-sm text-[var(--muted)]" role="status">
              {message}
            </p>
          ) : null}

          {tags.length ? (
            <ul className="mt-5 max-h-[45vh] divide-y divide-[var(--line)] overflow-y-auto border-y border-[var(--line)]">
              {tags.map((tag) => (
                <li className="py-3" key={tag.id}>
                  {editingId === tag.id ? (
                    <form className="flex flex-wrap gap-2" onSubmit={renameTag}>
                      <label className="sr-only" htmlFor={`rename-tag-${tag.id}`}>
                        Rename {tag.name}
                      </label>
                      <input
                        autoFocus
                        className="focus-ring min-h-10 min-w-0 flex-1 border border-[var(--line)] bg-white/70 px-3 text-sm outline-none"
                        id={`rename-tag-${tag.id}`}
                        maxLength={50}
                        onChange={(event) => setEditingName(event.target.value)}
                        value={editingName}
                      />
                      <ActionButton disabled={isSaving} type="submit">
                        Save
                      </ActionButton>
                      <ActionButton
                        disabled={isSaving}
                        onClick={() => setEditingId(null)}
                        variant="quiet"
                      >
                        Cancel
                      </ActionButton>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <TagChip>{tag.name}</TagChip>
                      <div className="flex gap-1">
                        <button
                          aria-label={`Rename ${tag.name}`}
                          className="focus-ring inline-flex h-9 w-9 items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)]"
                          disabled={isSaving}
                          onClick={() => {
                            setEditingId(tag.id);
                            setEditingName(tag.name);
                            setDeleteId(null);
                            setErrorMessage(null);
                          }}
                          type="button"
                        >
                          <Icon name="edit" size={16} />
                        </button>
                        <button
                          aria-label={`Delete ${tag.name}`}
                          className="focus-ring inline-flex h-9 w-9 items-center justify-center text-[var(--muted)] hover:text-red-800"
                          disabled={isSaving}
                          onClick={() => {
                            setDeleteId(tag.id);
                            setEditingId(null);
                            setErrorMessage(null);
                          }}
                          type="button"
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                  {deleteId === tag.id ? (
                    <div className="mt-3 border border-[var(--line)] bg-white/50 p-3">
                      <p className="text-sm">
                        Delete “{tag.name}”? {tagKind === "outfit" ? "Outfits" : "Clothing items"} will be kept.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <ActionButton
                          disabled={isSaving}
                          onClick={() => void deleteTag(tag)}
                          variant="quiet"
                        >
                          {isSaving ? "Deleting…" : "Delete tag"}
                        </ActionButton>
                        <ActionButton
                          disabled={isSaving}
                          onClick={() => setDeleteId(null)}
                          variant="secondary"
                        >
                          Keep tag
                        </ActionButton>
                      </div>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 border border-dashed border-[var(--line)] px-4 py-6 text-center text-sm text-[var(--muted)]">
              No {tagKind} tags yet. Create one to start organising your {tagKind === "outfit" ? "outfits" : "wardrobe"}.
            </p>
          )}
        </Modal>
      ) : null}
    </>
  );
}
