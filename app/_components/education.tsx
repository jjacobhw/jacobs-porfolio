import { FileTree, type TreeNode } from "@/components/ui/file-tree";
import { cn } from "@/lib/utils";
import type { Activity, EducationEntry } from "../_data/profile";

function activityNode({
  title,
  period,
  role,
  issuer,
  description,
}: Activity): TreeNode {
  return { name: title, subtitle: role ?? issuer, meta: period, description };
}

// School, then its sections, then what is in each. Empty sections are left out.
function schoolNode(entry: EducationEntry): TreeNode {
  const sections: TreeNode[] = [
    {
      name: "Coursework",
      children: entry.coursework.map(({ level, courses }) => ({
        name: level,
        children: courses.map((name) => ({ name })),
      })),
    },
    { name: "Activities", children: entry.activities.map(activityNode) },
    {
      name: "Extracurriculars",
      children: entry.extracurriculars.map(activityNode),
    },
  ];

  return {
    name: entry.school,
    meta: entry.period,
    description: entry.degree,
    children: sections.filter((section) => section.children!.length > 0),
  };
}

const TITLE =
  "text-[clamp(1.875rem,1.25rem+3.5cqi,2.75rem)] font-semibold tracking-tight";
const TREE = "mt-6 text-[clamp(0.8125rem,0.75rem+0.25cqi,0.9375rem)]";

export function Education({
  entries,
  certifications,
}: {
  entries: EducationEntry[];
  certifications: Activity[];
}) {
  return (
    // Capped so that lines stay readable in a maximized window.
    <div className="@container mx-auto w-full max-w-3xl">
      <h1 className={TITLE}>Education</h1>
      <FileTree data={entries.map(schoolNode)} className={TREE} />

      {certifications.length > 0 && (
        <section className="mt-12">
          <h2 className={TITLE}>Certifications</h2>
          <FileTree
            data={certifications.map(activityNode)}
            className={cn(TREE, "ml-0 mt-4")}
          />
        </section>
      )}
    </div>
  );
}
