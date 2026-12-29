"use client";

import { useActionState } from "react";
import { deleteDestination } from "./actions";

export default function DestinationDeleteButton({ id, name }) {
  const [state, formAction, isPending] = useActionState(deleteDestination, {});

  return (
    <div className="flex flex-col items-start gap-1">
      <form
        action={formAction}
        onSubmit={(event) => {
          if (!window.confirm(`Hapus destinasi "${name}"? Tindakan ini tidak dapat dibatalkan.`)) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg border border-[#FDA29B] px-3 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-60"
        >
          {isPending ? "Menghapus..." : "Hapus"}
        </button>
      </form>
      {state.error && <p role="alert" className="max-w-56 text-xs text-[#B42318]">{state.error}</p>}
      {state.success && <p role="status" className="text-xs text-[#027A48]">{state.success}</p>}
    </div>
  );
}
