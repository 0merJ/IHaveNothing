import "server-only";

import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { processPendingStorageCleanup } from "@/lib/wardrobe/server";
import {
  type ImageContentType,
  maxImageBytes,
  parseStorageQuotaBytes,
  validateImageBytes,
} from "@/lib/wardrobe/image-validation.mjs";
import {
  clothingCategories,
  type ClothingCategory,
} from "@/lib/wardrobe/types";

export const wardrobeBucket = "wardrobe-images";
export { maxImageBytes };
const maxRequestBytes = maxImageBytes + 64 * 1024;

export type ClothingFields = {
  name: string | null;
  category: ClothingCategory;
  colour: string | null;
  brand: string | null;
  notes: string | null;
};

export type ValidatedImage = {
  file: File;
  contentType: ImageContentType;
  extension: string;
};

export type AuthenticatedRequest = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
};

export async function getAuthenticatedRequest(
  request: Request,
): Promise<AuthenticatedRequest | NextResponse> {
  const environment = getSupabaseEnvironment();
  if (!environment || !process.env.SUPABASE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Wardrobe storage is not configured on this server." },
      { status: 503 },
    );
  }

  if (request.headers.get("origin") !== new URL(environment.siteUrl).origin) {
    return NextResponse.json({ error: "Request origin not allowed." }, {
      status: 403,
    });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    console.error("Wardrobe request could not verify the session:", error.message);
    return NextResponse.json(
      { error: "A valid signed-in session is required." },
      { status: 401 },
    );
  }
  if (!data.user) {
    return NextResponse.json(
      { error: "A valid signed-in session is required." },
      { status: 401 },
    );
  }

  return { supabase, userId: data.user.id };
}

export function isAuthenticatedRequest(
  value: AuthenticatedRequest | NextResponse,
): value is AuthenticatedRequest {
  return !(value instanceof NextResponse);
}

export function validateContentLength(request: Request): NextResponse | null {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxRequestBytes) {
    return NextResponse.json(
      { error: "Images must be 10 MiB or smaller." },
      { status: 413 },
    );
  }
  return null;
}

export async function parseLimitedFormData(
  request: Request,
): Promise<{ formData: FormData; error: null } | { formData: null; error: NextResponse }> {
  const contentType = request.headers.get("content-type");
  if (!contentType?.toLowerCase().startsWith("multipart/form-data;")) {
    return {
      formData: null,
      error: NextResponse.json(
        { error: "Submit the clothing item as a multipart form." },
        { status: 400 },
      ),
    };
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return {
      formData: null,
      error: NextResponse.json(
        { error: "The item form is empty." },
        { status: 400 },
      ),
    };
  }

  const chunks: ArrayBuffer[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maxRequestBytes) {
        await reader.cancel();
        return {
          formData: null,
          error: NextResponse.json(
            { error: "Images must be 10 MiB or smaller." },
            { status: 413 },
          ),
        };
      }

      const copy = new Uint8Array(value.byteLength);
      copy.set(value);
      chunks.push(copy.buffer);
    }

    const body = new Blob(chunks, { type: contentType });
    const formData = await new Request(request.url, {
      method: "POST",
      headers: { "content-type": contentType },
      body,
    }).formData();
    return { formData, error: null };
  } catch (error) {
    console.error("Wardrobe multipart form could not be parsed:", error);
    return {
      formData: null,
      error: NextResponse.json(
        { error: "The item form could not be read. Please try again." },
        { status: 400 },
      ),
    };
  }
}

function optionalText(
  formData: FormData,
  fieldName: string,
  maximumLength: number,
): { value: string | null; error: string | null } {
  const entry = formData.get(fieldName);
  if (entry === null) {
    return { value: null, error: null };
  }
  if (typeof entry !== "string") {
    return { value: null, error: `${fieldName} must be text.` };
  }

  const value = entry.trim();
  if (value.length > maximumLength) {
    return {
      value: null,
      error: `${fieldName} must be ${maximumLength} characters or fewer.`,
    };
  }
  return { value: value || null, error: null };
}

export function validateClothingFields(
  formData: FormData,
): { fields: ClothingFields; error: null } | { fields: null; error: string } {
  const category = formData.get("category");
  if (
    typeof category !== "string" ||
    !clothingCategories.includes(category as ClothingCategory)
  ) {
    return { fields: null, error: "Choose a valid clothing category." };
  }

  const name = optionalText(formData, "name", 100);
  const colour = optionalText(formData, "colour", 80);
  const brand = optionalText(formData, "brand", 100);
  const notes = optionalText(formData, "notes", 2000);
  const error = name.error ?? colour.error ?? brand.error ?? notes.error;
  if (error) {
    return { fields: null, error };
  }

  return {
    fields: {
      name: name.value,
      category: category as ClothingCategory,
      colour: colour.value,
      brand: brand.value,
      notes: notes.value,
    },
    error: null,
  };
}

export async function validateOwnedClothingTagIds(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  tagIds: string[],
): Promise<{ error: string | null; status: number }> {
  if (tagIds.length === 0) {
    return { error: null, status: 200 };
  }

  const { data, error } = await supabase
    .from("tags")
    .select("id")
    .eq("user_id", userId)
    .eq("scope", "clothing")
    .in("id", tagIds);

  if (error) {
    console.error(
      "Clothing tag ownership could not be verified:",
      error.code ?? "unknown database error",
    );
    return {
      error: "Selected tags could not be verified. Please try again.",
      status: 500,
    };
  }
  if ((data ?? []).length !== tagIds.length) {
    return {
      error: "One or more selected tags are invalid.",
      status: 400,
    };
  }

  return { error: null, status: 200 };
}

export async function validateImage(
  entry: FormDataEntryValue | null,
): Promise<{ image: ValidatedImage; error: null } | { image: null; error: string }> {
  if (!(entry instanceof File)) {
    return { image: null, error: "Choose an image to upload." };
  }
  const bytes = new Uint8Array(await entry.slice(0, 12).arrayBuffer());
  const validation = validateImageBytes(entry.size, entry.type, bytes);
  if (!validation.valid) {
    if (validation.reason === "too_large" || validation.reason === "empty") {
      return {
        image: null,
        error: "Choose a non-empty image that is 10 MiB or smaller.",
      };
    }
    if (validation.reason === "unsupported_type") {
      return { image: null, error: "Use a JPEG, PNG, or WebP image." };
    }
    return {
      image: null,
      error: "The image contents do not match the selected file type.",
    };
  }

  return {
    image: {
      file: entry,
      contentType: validation.contentType,
      extension: validation.extension,
    },
    error: null,
  };
}

export function getStorageQuotaBytes(): number {
  return parseStorageQuotaBytes(process.env.WARDROBE_STORAGE_QUOTA_MB);
}

export async function reserveImageStorage(
  userId: string,
  imageBytes: number,
): Promise<{
  reservationId: string | null;
  error: string | null;
  code: string | null;
}> {
  const quotaBytes = getStorageQuotaBytes();
  if (imageBytes > quotaBytes) {
    return {
      reservationId: null,
      error: "This image is larger than your available wardrobe storage quota.",
      code: "storage_quota_exceeded",
    };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("reserve_wardrobe_upload", {
    p_user_id: userId,
    p_reserved_bytes: imageBytes,
    p_quota_bytes: quotaBytes,
  });

  if (error) {
    if (error.message.includes("WARDROBE_STORAGE_QUOTA_EXCEEDED")) {
      return {
        reservationId: null,
        error: "Your wardrobe storage quota is full. Remove an image or increase your configured quota.",
        code: "storage_quota_exceeded",
      };
    }
    if (error.message.includes("WARDROBE_ACCOUNT_DELETION_IN_PROGRESS")) {
      return {
        reservationId: null,
        error: "Wardrobe changes are unavailable while account deletion is in progress.",
        code: "account_deletion_in_progress",
      };
    }
    throw new Error(`Could not reserve wardrobe image storage: ${error.message}`);
  }

  if (typeof data !== "string") {
    throw new Error("The storage quota reservation returned no reservation ID.");
  }
  return { reservationId: data, error: null, code: null };
}

export async function releaseImageStorage(
  userId: string,
  reservationId: string,
): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.rpc("release_wardrobe_upload", {
    p_user_id: userId,
    p_reservation_id: reservationId,
  });
  if (error) {
    throw new Error(`Could not release wardrobe image storage reservation: ${error.message}`);
  }
}

export async function uploadImageWithQuota(
  userId: string,
  image: ValidatedImage,
): Promise<
  | {
      objectPath: string;
      warnings: string[];
      reservationId: string;
      error: null;
    }
  | {
      objectPath: null;
      warnings: string[];
      reservationId: string | null;
      error: { message: string; status: number; code: string | null };
    }
> {
  let reservationId: string | null = null;
  let objectPath: string | null = null;
  let failure: { message: string; status: number; code: string | null } | null =
    null;
  const warnings: string[] = [];

  try {
    const reservation = await reserveImageStorage(userId, image.file.size);
    if (reservation.error) {
      failure = {
        message: reservation.error,
        status: 409,
        code: reservation.code,
      };
    } else {
      reservationId = reservation.reservationId;
      if (!reservationId) {
        throw new Error("Storage quota reservation returned no ID.");
      }

      objectPath = `${userId}/${randomUUID()}.${image.extension}`;
      const admin = createAdminClient();
      const { error } = await admin.storage.from(wardrobeBucket).upload(
        objectPath,
        image.file,
        {
          cacheControl: "3600",
          contentType: image.contentType,
          upsert: false,
        },
      );
      if (error) {
        throw new Error(`Could not upload wardrobe image: ${error.message}`);
      }
    }
  } catch (error) {
    console.error("Wardrobe image upload failed:", error);
    failure = {
      message: "The image could not be uploaded. Please try again.",
      status: 500,
      code: null,
    };
  }

  if (failure && objectPath) {
    try {
      const cleanupResult = await removeUploadedImage(userId, objectPath);
      if (cleanupResult === "queued") {
        warnings.push("The uploaded image is queued for cleanup.");
      } else if (cleanupResult === "failed") {
        warnings.push("Image cleanup could not be queued. Please contact support.");
      }
    } catch (error) {
      console.error("Wardrobe image cleanup could not be queued:", error);
      warnings.push(
        "Image cleanup could not be confirmed. Account cleanup will also remove this file.",
      );
    }
    objectPath = null;
  }

  if (failure || !objectPath) {
    return {
      objectPath: null,
      warnings,
      reservationId,
      error:
        failure ?? {
          message: "The image could not be uploaded.",
          status: 500,
          code: null,
        },
    };
  }

  if (!reservationId) {
    return {
      objectPath: null,
      warnings,
      reservationId: null,
      error: {
        message: "The image could not be uploaded.",
        status: 500,
        code: null,
      },
    };
  }
  return { objectPath, warnings, reservationId, error: null };
}

export async function removeUploadedImage(
  userId: string,
  objectPath: string,
): Promise<"queued" | "failed"> {
  return (await queueUploadedImageCleanup(userId, objectPath)) ? "queued" : "failed";
}

export async function queueUploadedImageCleanup(
  userId: string,
  objectPath: string,
): Promise<boolean> {
  const admin = createAdminClient();
  try {
    const { error } = await admin.rpc("enqueue_wardrobe_image_cleanup", {
      p_user_id: userId,
      p_object_path: objectPath,
    });
    if (error) {
      console.error("Wardrobe image cleanup could not be queued:", error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Wardrobe image cleanup could not be queued:", error);
    return false;
  }
}

export async function cleanupQueuedImage(
  userId: string,
  objectPath: string,
): Promise<boolean> {
  try {
    await processPendingStorageCleanup(userId);
  } catch (error) {
    console.error("Wardrobe image cleanup could not be retried:", error);
    return false;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("wardrobe_storage_cleanup_jobs")
    .select("id")
    .eq("user_id", userId)
    .eq("object_path", objectPath)
    .maybeSingle();

  if (error) {
    console.error("Wardrobe image cleanup status could not be checked:", error.message);
    return false;
  }
  return !data;
}

export function isValidItemId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

