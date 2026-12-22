"use client";

import { useState, useTransition } from "react";
import { cancelReservation } from "@/lib/actions/reservations";

export function CancelReservationButton({ orderId }: { orderId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirmCancellation() {
    startTransition(async () => {
      setMessage(null);
      try {
        const result = await cancelReservation(orderId);
        if (result.ok) {
          setMessage("Reservation cancelled.");
          setConfirming(false);
        } else {
          setMessage(result.error);
        }
      } catch {
        setMessage("Unable to cancel this reservation. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-2">
      {!confirming ? (
        <button
          type="button"
          onClick={() => {
            setMessage(null);
            setConfirming(true);
          }}
          className="rounded-lg border border-destructive px-3 py-2 text-sm font-medium text-destructive outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-ring"
        >
          Cancel reservation
        </button>
      ) : (
        <div className="space-y-2 rounded-lg border border-destructive/40 p-3">
          <p id={`cancel-confirm-${orderId}`} className="text-sm font-medium">
            Cancel this reservation and return its items to stock?
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={confirmCancellation}
              disabled={pending}
              aria-describedby={`cancel-confirm-${orderId}`}
              className="rounded-lg bg-destructive px-3 py-2 text-sm font-medium text-white outline-none hover:bg-destructive/90 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              {pending ? "Cancelling…" : "Confirm cancellation"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={pending}
              className="rounded-lg border px-3 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              Keep reservation
            </button>
          </div>
        </div>
      )}
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
