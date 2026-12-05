import { createFileRoute } from "@tanstack/react-router";

import { AdminPanel } from "../components/log/admin-panel";
import { SiteFooter } from "../components/log/site-footer";
import { SiteNav } from "../components/log/site-nav";
import { loadAdminPage } from "../lib/api/content.functions";

export const Route = createFileRoute("/admin")({
  loader: () => loadAdminPage(),
  head: () => ({
    meta: [
      { title: "Admin, Outside With Shadyn" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const data = Route.useLoaderData();

  return (
    <div className="bg-navy">
      <SiteNav />
      <main className="px-[var(--page-gutter)] pb-24 pt-32 md:pt-40">
        <AdminPanel data={data} />
      </main>
      <SiteFooter />
    </div>
  );
}
