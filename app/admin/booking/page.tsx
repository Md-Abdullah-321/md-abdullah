import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  getAvailabilityAdmin,
  getBookingAdmin,
  type BookingAdminRow,
} from "@/lib/booking";
import type { AvailabilitySettings } from "@/lib/availability";
import { AvailabilityForm, BookingForm } from "./booking-form";

export const dynamic = "force-dynamic";

export default async function AdminBookingPage() {
  let booking: BookingAdminRow | null = null;
  let availability: AvailabilitySettings | null = null;
  let error: string | null = null;

  try {
    [booking, availability] = await Promise.all([
      getBookingAdmin(),
      getAvailabilityAdmin(),
    ]);
  } catch (e) {
    console.error("[Admin] Failed to load booking settings:", e);
    error = e instanceof Error ? e.message : "Failed to load booking settings.";
  }

  return (
    <div className="space-y-10">
      <AdminPageHeader
        title="Booking & availability"
        description="Connect a scheduler so the “Book a free call” buttons open it, and set the hours shown in each visitor's time zone."
      />

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {booking && (
        <section>
          <h2 className="mb-1 text-lg font-semibold">Booking</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            When a URL is set, every contact CTA opens your scheduler instead of
            the contact section. Leave it empty to keep the form as the only path.
          </p>
          <BookingForm row={booking} />
        </section>
      )}

      {availability && (
        <section>
          <h2 className="mb-1 text-lg font-semibold">Availability</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Shown under the hero and in the contact section, translated into the
            visitor&apos;s own time zone.
          </p>
          <AvailabilityForm settings={availability} />
        </section>
      )}
    </div>
  );
}
