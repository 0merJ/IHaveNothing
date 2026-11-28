"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ActionButton,
  ActionLink,
  ImageFrame,
  PageHeading,
} from "@/components/wardrobe-ui";
import {
  clothingCategories,
  type ClothingCategory,
  type ClothingView,
} from "@/lib/wardrobe/types";

type ClothingFormProps = {
  item?: ClothingView;
};

type MutationResponse = {
  id?: string;
  error?: string;
  warnings?: string[];
};

export function ClothingForm({ item }: ClothingFormProps) {
  const router = useRouter();
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(
    () => () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    },
    [filePreview],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setWarnings([]);

    const formData = new FormData(event.currentTarget);
    const imageField = formData.get("image");
    const hasReplacement =
      imageField instanceof File && imageField.size > 0;

    if (!item && !hasReplacement) {
      setErrorMessage("Choose an image to add to your wardrobe.");
      return;
    }
    if (hasReplacement && imageField instanceof File) {
      if (imageField.size > 10 * 1024 * 1024) {
        setErrorMessage("Images must be 10 MiB or smaller.");
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(imageField.type)) {
        setErrorMessage("Use a JPEG, PNG, or WebP image.");
        return;
      }
    }

    setIsSaving(true);
    try {
      const response = await fetch(
        item ? `/api/wardrobe/${item.id}` : "/api/wardrobe",
        {
          method: item ? "PATCH" : "POST",
          body: formData,
        },
      );
      let result: MutationResponse;
      try {
        result = (await response.json()) as MutationResponse;
      } catch {
        throw new Error("The server returned an unreadable response.");
      }

      if (!response.ok) {
        setWarnings(result.warnings ?? []);
        throw new Error(result.error ?? "The clothing item could not be saved.");
      }

      const itemId = result.id ?? item?.id;
      if (!itemId) {
        throw new Error("The server saved the item but returned no item ID.");
      }

      const warning = result.warnings?.join(" ");
      const destination = `/app/wardrobe/${itemId}${
        warning ? `?warning=${encodeURIComponent(warning)}` : ""
      }`;
      router.replace(destination);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "The clothing item could not be saved. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const previewImage = filePreview ?? item?.image;

  return (
    <div>
      <PageHeading
        eyebrow={item ? "Update a wardrobe piece" : "A quick addition"}
        title={item ? "Edit clothing" : "Add clothing"}
        description={
          item
            ? "Change the details or replace the photo. Your existing photo stays in place until the update succeeds."
            : "A photo and category are all you need. The rest can wait."
        }
      />

      <form
        className="grid gap-8 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)] lg:gap-12"
        onSubmit={handleSubmit}
      >
        <div>
          <label
            className="mb-2 block text-sm font-medium"
            htmlFor="clothing-image"
          >
            Photo{item ? " (optional replacement)" : ""}
          </label>
          {previewImage ? (
            <ImageFrame
              alt="Preview of clothing item"
              className="mb-4 aspect-[4/5] max-h-[560px]"
              priority
              sizes="(max-width: 1024px) 100vw, 35vw"
              src={previewImage}
            />
          ) : (
            <div className="mb-4 flex aspect-[4/5] max-h-[560px] items-center justify-center border border-dashed border-[var(--line)] bg-white/40 px-6 text-center text-sm text-[var(--muted)]">
              Your selected image will appear here.
            </div>
          )}
          <input
            accept="image/jpeg,image/png,image/webp"
            className="focus-ring block w-full border border-[var(--line)] bg-white/60 p-3 text-sm file:mr-3 file:border-0 file:bg-[var(--foreground)] file:px-3 file:py-2 file:text-sm file:text-white"
            id="clothing-image"
            name="image"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              setFilePreview(file ? URL.createObjectURL(file) : null);
            }}
            required={!item}
            type="file"
          />
          <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
            JPEG, PNG, or WebP · maximum 10 MiB
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <label className="block text-sm font-medium" htmlFor="category">
            Category <span aria-hidden="true">*</span>
            <select
              className="focus-ring mt-2 min-h-12 w-full border border-[var(--line)] bg-white/60 px-3 text-sm font-normal outline-none"
              defaultValue={item?.category ?? ""}
              id="category"
              name="category"
              required
            >
              <option disabled value="">
                Choose a category
              </option>
              {clothingCategories.map((category: ClothingCategory) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium" htmlFor="name">
            Name <span className="font-normal text-[var(--muted)]">(optional)</span>
            <input
              className="focus-ring mt-2 min-h-12 w-full border border-[var(--line)] bg-white/60 px-3 text-sm font-normal outline-none"
              defaultValue={item?.name ?? ""}
              id="name"
              maxLength={100}
              name="name"
              placeholder="e.g. Everyday denim jacket"
              type="text"
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-medium" htmlFor="colour">
              Colour <span className="font-normal text-[var(--muted)]">(optional)</span>
              <input
                className="focus-ring mt-2 min-h-12 w-full border border-[var(--line)] bg-white/60 px-3 text-sm font-normal outline-none"
                defaultValue={item?.colour ?? ""}
                id="colour"
                maxLength={80}
                name="colour"
                type="text"
              />
            </label>
            <label className="block text-sm font-medium" htmlFor="brand">
              Brand <span className="font-normal text-[var(--muted)]">(optional)</span>
              <input
                className="focus-ring mt-2 min-h-12 w-full border border-[var(--line)] bg-white/60 px-3 text-sm font-normal outline-none"
                defaultValue={item?.brand ?? ""}
                id="brand"
                maxLength={100}
                name="brand"
                type="text"
              />
            </label>
          </div>

          <label className="block text-sm font-medium" htmlFor="notes">
            Notes <span className="font-normal text-[var(--muted)]">(optional)</span>
            <textarea
              className="focus-ring mt-2 min-h-32 w-full resize-y border border-[var(--line)] bg-white/60 px-3 py-3 text-sm font-normal outline-none"
              defaultValue={item?.notes ?? ""}
              id="notes"
              maxLength={2000}
              name="notes"
              placeholder="Anything you would like to remember about this piece"
            />
          </label>

          {errorMessage ? (
            <p
              aria-live="assertive"
              className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}
          {warnings.length ? (
            <ul
              aria-live="polite"
              className="border border-[var(--line)] bg-white/70 px-4 py-3 text-sm text-[var(--muted)]"
              role="status"
            >
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : null}

          <div className="mt-2 flex flex-wrap gap-3">
            <ActionButton disabled={isSaving} icon="check" type="submit">
              {isSaving ? "Saving…" : item ? "Save changes" : "Add to wardrobe"}
            </ActionButton>
            <ActionLink
              href={
                item ? `/app/wardrobe/${item.id}` : "/app/wardrobe"
              }
              variant="secondary"
            >
              Cancel
            </ActionLink>
          </div>
        </div>
      </form>
    </div>
  );
}
