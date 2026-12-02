import {
  getHomeDemos,
  getHomeSectionHeads,
  getSiteShell,
  resolveShellLabels,
} from "@/lib/supabase/site-content";
import { DemoStrip } from "./demo-strip";

export async function HomeDemos() {
  const [heads, demos, shell] = await Promise.all([
    getHomeSectionHeads(),
    getHomeDemos(),
    getSiteShell(),
  ]);

  if (demos.length === 0) return null;
  const head = heads.demos;
  const labels = resolveShellLabels(shell);

  return (
    <DemoStrip
      demos={demos}
      eyebrow={head?.eyebrow}
      heading={head?.heading}
      lead={head?.lead}
      linkNote={head?.link_note}
      linkLabel={head?.link_label}
      linkHref={head?.link_href}
      newTabLabel={labels.newTab}
    />
  );
}
