import { NextResponse } from "next/server";
import {
  cleanupQueuedImage,
  getAuthenticatedRequest,
  isAuthenticatedRequest,
  isValidItemId,
  releaseImageStorage,
  removeUploadedImage,
  uploadImageWithQuota,
  validateClothingFields,
  validateOwnedClothingTagIds,
  validateContentLength,
  validateImage,
  parseLimitedFormData,
  type AuthenticatedRequest,
} from "@/lib/wardrobe/mutations";
import { parseTagIds } from "@/lib/wardrobe/tag-validation.mjs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function findOwnedItem(
  supabase: AuthenticatedRequest["supabase"],
  userId: string,
  itemId: string,
): Promise<{ imagePath: string | null; error: string | null }> {
  const { data, error } = await supabase
    .from("clothing_items")
    .select("image_path")
    .eq("user_id", userId)
    .eq("id", itemId)
    .maybeSingle();

  if (error) {
    return { imagePath: null, error: error.message };
  }
  return { imagePath: data?.image_path ?? null, error: null };
}

export async function PATCH(request: Request, context: RouteContext) {
  const authenticated = await getAuthenticatedRequest(request);
  if (!isAuthenticatedRequest(authenticated)) {
    return authenticated;
  }

  const { id } = await context.params;
  if (!isValidItemId(id)) {
    return NextResponse.json({ error: "Clothing item not found." }, {
      status: 404,
    });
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

  const { imagePath, error: lookupError } = await findOwnedItem(
    authenticated.supabase,
    authenticated.userId,
    id,
  );
  if (lookupError) {
    console.error("Wardrobe item could not be loaded for update:", lookupError);
    return NextResponse.json(
      { error: "The clothing item could not be loaded. Please try again." },
      { status: 500 },
    );
  }
  if (!imagePath) {
    return NextResponse.json({ error: "Clothing item not found." }, {
      status: 404,
    });
  }

  const imageEntry = formData.get("image");
  let newImagePath = imagePath;
  let reservationId: string | null = null;
  const warnings: string[] = [];

  if (imageEntry instanceof File && imageEntry.size > 0) {
    const { image, error: imageError } = await validateImage(imageEntry);
    if (imageError) {
      return NextResponse.json({ error: imageError }, { status: 400 });
    }
    if (!image) {
      return NextResponse.json({ error: "Choose a valid replacement image." }, {
        status: 400,
      });
    }

    const upload = await uploadImageWithQuota(authenticated.userId, image);
    warnings.push(...upload.warnings);
    if (upload.error) {
      if (upload.reservationId) {
        try {
          await releaseImageStorage(authenticated.userId, upload.reservationId);
        } catch (error) {
          console.error("Wardrobe upload reservation could not be released:", error);
          warnings.push(
            "Quota cleanup is delayed; the reservation will expire automatically.",
          );
        }
      }
      return NextResponse.json(
        { error: upload.error.message, code: upload.error.code, warnings },
        { status: upload.error.status },
      );
    }
    newImagePath = upload.objectPath;
    reservationId = upload.reservationId;
  } else if (imageEntry !== null && !(imageEntry instanceof File)) {
    return NextResponse.json(
      { error: "The replacement image field is invalid." },
      { status: 400 },
    );
  } else if (imageEntry instanceof File && imageEntry.size === 0 && imageEntry.name) {
    return NextResponse.json({ error: "Choose a non-empty replacement image." }, {
      status: 400,
    });
  }

  let updateError: { message: string } | null = null;
  let updateStateUnknown = false;
  try {
    const { error } = await authenticated.supabase.rpc(
      "update_clothing_item_with_tags",
      {
        p_item_id: id,
        p_name: fields.name,
        p_category: fields.category,
        p_colour: fields.colour,
        p_brand: fields.brand,
        p_notes: fields.notes,
        p_image_path: newImagePath,
        p_tag_ids: parsedTagIds.tagIds,
      },
    );
    updateError = error;
  } catch (error) {
    console.error("Wardrobe item update request failed:", error);
    updateError = { message: "WARDROBE_ITEM_UPDATE_REQUEST_FAILED" };
    if (newImagePath !== imagePath) {
      try {
        const currentItem = await findOwnedItem(
          authenticated.supabase,
          authenticated.userId,
          id,
        );
        if (currentItem.error) {
          updateStateUnknown = true;
        } else if (currentItem.imagePath === newImagePath) {
          updateError = null;
        }
      } catch (lookupError) {
        console.error("Wardrobe item update state could not be verified:", lookupError);
        updateStateUnknown = true;
      }
    }
  }

  if (updateError) {
    console.error("Wardrobe item update failed:", updateError.message);
    if (newImagePath !== imagePath) {
      if (updateStateUnknown) {
        warnings.push(
          "The update could not be confirmed, so the replacement image was retained to avoid breaking the item.",
        );
      } else {
        const cleanupResult = await removeUploadedImage(
          authenticated.userId,
          newImagePath,
        );
        if (cleanupResult === "queued") {
          warnings.push("The replacement image is queued for cleanup.");
        } else if (cleanupResult === "failed") {
          warnings.push("Image cleanup could not be queued. Please contact support.");
        }
      }
    }
  } else if (newImagePath !== imagePath) {
    try {
      const oldImageCleaned = await cleanupQueuedImage(
        authenticated.userId,
        imagePath,
      );
      if (!oldImageCleaned) {
        warnings.push(
          "The item was updated, but its previous image remains queued for cleanup.",
        );
      }
    } catch (error) {
      console.error("Previous wardrobe image cleanup did not complete:", error);
      warnings.push(
        "The item was updated, but its previous image remains queued for cleanup.",
      );
    }
  }

  if (reservationId) {
    try {
      await releaseImageStorage(authenticated.userId, reservationId);
    } catch (error) {
      console.error("Wardrobe upload reservation could not be released:", error);
      warnings.push("Quota cleanup is delayed; the reservation will expire automatically.");
    }
  }

  if (updateError) {
    return NextResponse.json(
      {
        error: updateError.message.includes("CLOTHING_ITEM_NOT_FOUND")
          ? "Clothing item not found."
          : "The clothing item could not be updated. Please try again.",
        warnings,
      },
      { status: updateError.message.includes("CLOTHING_ITEM_NOT_FOUND") ? 404 : 500 },
    );
  }

  return NextResponse.json({ id, warnings });
}

export async function DELETE(request: Request, context: RouteContext) {
  const authenticated = await getAuthenticatedRequest(request);
  if (!isAuthenticatedRequest(authenticated)) {
    return authenticated;
  }

  const { id } = await context.params;
  if (!isValidItemId(id)) {
    return NextResponse.json({ error: "Clothing item not found." }, {
      status: 404,
    });
  }

  const { data: imagePath, error } = await authenticated.supabase.rpc(
    "delete_clothing_item_with_cleanup",
    { p_item_id: id },
  );

  if (error) {
    console.error("Wardrobe item deletion failed:", error.message);
    return NextResponse.json(
      {
        error: error.message.includes("CLOTHING_ITEM_NOT_FOUND")
          ? "Clothing item not found."
          : "The clothing item could not be deleted. Please try again.",
      },
      { status: error.message.includes("CLOTHING_ITEM_NOT_FOUND") ? 404 : 500 },
    );
  }

  let cleanupWarning: string | null = null;
  if (typeof imagePath === "string") {
    try {
      const imageCleaned = await cleanupQueuedImage(
        authenticated.userId,
        imagePath,
      );
      if (!imageCleaned) {
        cleanupWarning =
          "The item was deleted, but its image remains queued for secure cleanup.";
      }
    } catch (cleanupError) {
      console.error("Deleted wardrobe image cleanup did not complete:", cleanupError);
      cleanupWarning =
        "The item was deleted, but its image remains queued for secure cleanup.";
    }
  }

  return NextResponse.json({ id, cleanupWarning });
}
