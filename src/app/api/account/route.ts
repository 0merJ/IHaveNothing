import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const bucketName = "wardrobe-images";
const pageSize = 100;
const removalBatchSize = 100;
const maximumFolderDepth = 32;

async function removeUserFiles(
  admin: ReturnType<typeof createAdminClient>,
  prefix: string,
  depth = 0,
): Promise<void> {
  if (depth > maximumFolderDepth) {
    throw new Error("User storage path exceeds the supported nesting depth.");
  }

  while (true) {
    const { data, error } = await admin.storage
      .from(bucketName)
      .list(prefix, { limit: pageSize, offset: 0 });

    if (error) {
      throw error;
    }

    if (data.length === 0) {
      return;
    }

    const files: string[] = [];
    const folders: string[] = [];
    for (const entry of data) {
      const path = `${prefix}/${entry.name}`;
      if (entry.id) {
        files.push(path);
      } else {
        folders.push(path);
      }
    }

    for (const folder of folders) {
      await removeUserFiles(admin, folder, depth + 1);
    }

    for (let index = 0; index < files.length; index += removalBatchSize) {
      const { error: removalError } = await admin.storage
        .from(bucketName)
        .remove(files.slice(index, index + removalBatchSize));

      if (removalError) {
        throw removalError;
      }
    }
  }
}

async function releaseDeletionLock(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
): Promise<void> {
  const { error } = await admin
    .from("account_deletion_locks")
    .delete()
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}

export async function DELETE(request: NextRequest) {
  const environment = getSupabaseEnvironment();
  if (!environment || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Account deletion is not configured on this server." },
      { status: 503 },
    );
  }

  if (request.headers.get("origin") !== new URL(environment.siteUrl).origin) {
    return NextResponse.json({ error: "Request origin not allowed." }, {
      status: 403,
    });
  }

  const supabase = await createClient();
  const { data, error: authError } = await supabase.auth.getUser();

  if (authError || !data.user) {
    if (authError) {
      console.error("Account deletion could not verify the session:", authError.message);
    }
    return NextResponse.json(
      { error: "A valid signed-in session is required." },
      { status: 401 },
    );
  }

  const admin = createAdminClient();
  const { error: lockError } = await admin
    .from("account_deletion_locks")
    .upsert({ user_id: data.user.id });

  if (lockError) {
    console.error("Account deletion could not lock wardrobe storage:", lockError.message);
    return NextResponse.json(
      { error: "Account deletion could not start safely. Please retry." },
      { status: 503 },
    );
  }

  try {
    await removeUserFiles(admin, data.user.id);
  } catch (cleanupError) {
    console.error("Account image cleanup did not complete:", cleanupError);
    try {
      await releaseDeletionLock(admin, data.user.id);
    } catch (lockCleanupError) {
      console.error("Account deletion lock could not be released:", lockCleanupError);
      return NextResponse.json(
        {
          error:
            "Image cleanup did not complete and storage remains locked. Retry account deletion.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      {
        error:
          "Account data was not deleted because image cleanup did not complete. Retry the deletion.",
      },
      { status: 503 },
    );
  }

  const { error: deletionError } = await admin.auth.admin.deleteUser(data.user.id);
  if (deletionError) {
    console.error("Supabase account deletion failed:", deletionError.message);
    try {
      await releaseDeletionLock(admin, data.user.id);
    } catch (lockCleanupError) {
      console.error("Account deletion lock could not be released:", lockCleanupError);
      return NextResponse.json(
        {
          error:
            "Account deletion did not complete and storage remains locked. Retry account deletion.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      {
        error:
          "Image cleanup completed, but the account remains. Retry the deletion to finish.",
      },
      { status: 503 },
    );
  }

  return new NextResponse(null, { status: 204 });
}
