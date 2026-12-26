export function V6DefaultsNotice() {
  return (
    <div
      className="rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm"
      role="status"
    >
      <p className="font-medium">Defaults are currently active.</p>
      <p className="mt-1 text-muted-foreground">
        Run <code>supabase/migrations/052_v6_home_content.sql</code> in
        Supabase to enable saving edits here. Until then the live landing page
        uses the built-in defaults.
      </p>
    </div>
  );
}
