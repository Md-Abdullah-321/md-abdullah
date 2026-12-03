import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminSignOutButton } from "@/components/admin/admin-sign-out";
import { createClient } from "@/lib/supabase/server";

async function getAdminState(): Promise<"admin" | "not-admin" | "anonymous" | "unconfigured"> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return "unconfigured";
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return "anonymous";

  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin === true ? "admin" : "not-admin";
}

export default async function AdminLayout({
  children,
}: LayoutProps<"/admin">) {
  const state = await getAdminState();

  if (state === "anonymous") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
        <h1 className="text-xl font-bold">Please sign in.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You need an authorised admin account to open the dashboard.
        </p>
        <a
          href="/login"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Go to sign in
        </a>
      </div>
    );
  }

  if (state === "not-admin") {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
        <h1 className="text-xl font-bold">This account is not an admin.</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Signed in, but this account is not on the admin allowlist. Sign out
          and use an authorised account.
        </p>
        <AdminSignOutButton className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90" />
      </div>
    );
  }

  return (
    <div className="admin-shell flex min-h-screen flex-col lg:flex-row">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <AdminSidebar />
      <main id="admin-main" tabIndex={-1} className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
