import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { removeUserStorageFiles } from "@/lib/wardrobe/server";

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
  const { error: lockError } = await admin.rpc("begin_account_deletion", {
    p_user_id: data.user.id,
  });

  if (lockError) {
    if (lockError.message.includes("WARDROBE_UPLOADS_IN_PROGRESS")) {
      return NextResponse.json(
        {
          error:
            "A wardrobe image upload is still finishing. Wait a moment, then retry account deletion.",
        },
        { status: 409 },
      );
    }
    console.error("Account deletion could not lock wardrobe storage:", lockError.message);
    return NextResponse.json(
      { error: "Account deletion could not start safely. Please retry." },
      { status: 503 },
    );
  }

  const { error: deletionError } = await admin.auth.admin.deleteUser(data.user.id);
  if (deletionError) {
    console.error("Supabase account deletion failed:", deletionError.message);
    const { data: currentAccount, error: accountLookupError } =
      await admin.auth.admin.getUserById(data.user.id);

    if (accountLookupError?.status === 404) {
      console.warn(
        "Account deletion returned an error, but Supabase confirms the account no longer exists.",
      );
    } else if (!accountLookupError && currentAccount.user) {
      try {
        await releaseDeletionLock(admin, data.user.id);
        const { error: jobError } = await admin
          .from("account_storage_cleanup_jobs")
          .delete()
          .eq("user_id", data.user.id);
        if (jobError) {
          throw jobError;
        }
      } catch (lockCleanupError) {
        console.error(
          "Account deletion state could not be released:",
          lockCleanupError,
        );
        return NextResponse.json(
          {
            error:
              "Account deletion did not complete. Storage remains locked; retry account deletion.",
          },
          { status: 503 },
        );
      }

      return NextResponse.json(
        {
          error:
            "The account could not be deleted. Its images were preserved; please retry.",
        },
        { status: 503 },
      );
    } else {
      console.error(
        "Account deletion state could not be confirmed:",
        accountLookupError?.message ?? "No account data returned.",
      );
      return NextResponse.json(
        {
          error:
            "Account deletion may still be processing. Retry shortly; storage cleanup is safely queued.",
        },
        { status: 503 },
      );
    }
  }

  try {
    await removeUserStorageFiles(admin, data.user.id);
  } catch (cleanupError) {
    console.error("Account image cleanup remains queued:", cleanupError);
    return NextResponse.json(
      {
        message:
          "The account was deleted. Image cleanup is queued and will be retried.",
      },
      { status: 202 },
    );
  }

  const { error: cleanupJobError } = await admin
    .from("account_storage_cleanup_jobs")
    .delete()
    .eq("user_id", data.user.id);
  if (cleanupJobError) {
    console.error(
      "Completed account image cleanup job could not be cleared:",
      cleanupJobError.message,
    );
    return NextResponse.json(
      {
        message:
          "The account was deleted. Final image cleanup bookkeeping will be retried.",
      },
      { status: 202 },
    );
  }

  return new NextResponse(null, { status: 204 });
}
