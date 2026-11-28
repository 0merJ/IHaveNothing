"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton, Modal } from "@/components/wardrobe-ui";

export function OutfitDeleteButton({ outfitId }: { outfitId: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function deleteOutfit() {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/outfits/${outfitId}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "The outfit could not be deleted.");
      }
      router.push("/app/outfits");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "The outfit could not be deleted.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <ActionButton
        icon="trash"
        onClick={() => {
          setErrorMessage(null);
          setIsOpen(true);
        }}
        variant="quiet"
      >
        Delete
      </ActionButton>
      {isOpen ? (
        <Modal
          description="This removes the outfit and its links. Your clothing items and outfit tags will remain."
          onClose={() => {
            if (!isDeleting) setIsOpen(false);
          }}
          title="Delete this outfit?"
        >
          {errorMessage ? (
            <p className="mb-3 text-sm text-red-800" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <ActionButton disabled={isDeleting} onClick={() => void deleteOutfit()}>
              {isDeleting ? "Deleting…" : "Delete outfit"}
            </ActionButton>
            <ActionButton
              disabled={isDeleting}
              onClick={() => setIsOpen(false)}
              variant="secondary"
            >
              Keep outfit
            </ActionButton>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
