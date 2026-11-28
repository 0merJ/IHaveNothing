import { NextResponse } from "next/server";
import {
  getAuthenticatedRequest,
  isAuthenticatedRequest,
  queueUploadedImageCleanup,
  releaseImageStorage,
  removeUploadedImage,
  uploadImageWithQuota,
  validateClothingFields,
  validateOwnedClothingTagIds,
  validateContentLength,
  validateImage,
  parseLimitedFormData,
} from "@/lib/wardrobe/mutations";
import { parseTagIds } from "@/lib/wardrobe/tag-validation.mjs";

export async function POST(request: Request) {
  const authenticated = await getAuthenticatedRequest(request);
  if (!isAuthenticatedRequest(authenticated)) {
    return authenticated;
  }

  const sizeError = validateContentLength(request);
  if (sizeError) {
    return sizeError;
  }

  const { formData, error: formError } = await parseLimitedFormData(request);
  if (formError) {
    return formError;
  }

  const fieldValidation = validateClothingFields(formData);
  if (fieldValidation.error) {
    return NextResponse.json(
      { error: fieldValidation.error },
      { status: 400 },
    );
  }
  const fields = fieldValidation.fields;
  if (!fields) {
    return NextResponse.json(
      { error: "Clothing item details are invalid." },
      { status: 400 },
    );
  }

  const parsedTagIds = parseTagIds(formData.getAll("tagIds"));
  if (parsedTagIds.error || !parsedTagIds.tagIds) {
    return NextResponse.json(
      { error: parsedTagIds.error ?? "Tag selections are invalid." },
      { status: 400 },
    );
  }
  const tagOwnership = await validateOwnedClothingTagIds(
    authenticated.supabase,
    authenticated.userId,
    parsedTagIds.tagIds,
  );
  if (tagOwnership.error) {
    return NextResponse.json(
      { error: tagOwnership.error },
      { status: tagOwnership.status },
    );
  }

  const { image, error: imageError } = await validateImage(formData.get("image"));
  if (imageError) {
    return NextResponse.json({ error: imageError }, { status: 400 });
  }
  if (!image) {
    return NextResponse.json({ error: "Choose an image." }, { status: 400 });
  }

  const upload = await uploadImageWithQuota(authenticated.userId, image);
  const warnings = [...upload.warnings];
  if (upload.error) {
    if (upload.reservationId) {
      try {
        await releaseImageStorage(authenticated.userId, upload.reservationId);
      } catch (error) {
        console.error("Wardrobe upload reservation could not be released:", error);
        warnings.push("Quota cleanup is delayed; the reservation will expire automatically.");
      }
    }
    return NextResponse.json(
      { error: upload.error.message, code: upload.error.code, warnings },
      { status: upload.error.status },
    );
  }

  let itemId: string | null = null;
  let failure: string | null = null;
  try {
    const { data, error } = await authenticated.supabase.rpc(
      "create_clothing_item_with_tags",
      {
        p_name: fields.name,
        p_category: fields.category,
        p_colour: fields.colour,
        p_brand: fields.brand,
        p_notes: fields.notes,
        p_image_path: upload.objectPath,
        p_tag_ids: parsedTagIds.tagIds,
      },
    );

    if (error) {
      throw new Error(error.message);
    }
    if (typeof data !== "string") {
      throw new Error("Clothing item creation returned no item ID.");
    }
    itemId = data;
  } catch (error) {
    console.error("Wardrobe item creation failed:", error);
    let existingItem: { id: string } | null = null;
    let lookupError: string | null = null;
    try {
      const { data: item, error: itemError } = await authenticated.supabase
        .from("clothing_items")
        .select("id")
        .eq("user_id", authenticated.userId)
        .eq("image_path", upload.objectPath)
        .limit(1)
        .maybeSingle();
      existingItem = item;
      lookupError = itemError?.message ?? null;
    } catch (verificationError) {
      lookupError =
        verificationError instanceof Error
          ? verificationError.message
          : "Unknown item verification error.";
    }

    if (existingItem) {
      itemId = existingItem.id;
      warnings.push(
        "The item was saved, but the original response was interrupted.",
      );
    } else {
      failure = "The clothing item could not be saved. Please try again.";
      if (lookupError) {
        console.error(
          "Wardrobe item creation state could not be verified:",
          lookupError,
        );
        if (await queueUploadedImageCleanup(authenticated.userId, upload.objectPath)) {
          warnings.push(
            "The image was retained until its database reference can be checked.",
          );
        } else {
          warnings.push(
            "The image was retained because its save state is unknown; account cleanup will remove it if unreferenced.",
          );
        }
      } else {
        const cleanupResult = await removeUploadedImage(
          authenticated.userId,
          upload.objectPath,
        );
        if (cleanupResult === "queued") {
          warnings.push("The uploaded image is queued for cleanup.");
        } else if (cleanupResult === "failed") {
          warnings.push("Image cleanup could not be queued. Please contact support.");
        }
      }
    }
  }

  try {
    await releaseImageStorage(authenticated.userId, upload.reservationId);
  } catch (error) {
    console.error("Wardrobe upload reservation could not be released:", error);
    warnings.push("Quota cleanup is delayed; the reservation will expire automatically.");
  }

  if (failure || !itemId) {
    return NextResponse.json(
      { error: failure ?? "The clothing item could not be saved.", warnings },
      { status: 500 },
    );
  }

  return NextResponse.json({ id: itemId, warnings }, { status: 201 });
}
