// Adapted from @jatin-yadav05's File Tree on 21st.dev, as a fixed outline:
// nothing opens or closes.
import { cn } from "@/lib/utils";

export type TreeNode = {
  name: string;
  /** Always directly under the name. */
  subtitle?: string;
  /** Short, beside or below the name. */
  meta?: string;
  description?: string;
  /** A node with children is a folder, shown as a heading over them. */
  children?: TreeNode[];
};

const ROW = "flex items-start gap-2 rounded-md px-2 py-1 hover:bg-foreground/5";
// The box beside a row's first line, which keeps the dash level when names wrap.
const SLOT = "flex h-[1lh] w-4 shrink-0 items-center justify-center";

// Folder headings, by depth. Anything deeper takes the last size.
const HEADINGS = [
  "text-[1.5em] font-semibold",
  "text-[1.3em] font-semibold",
  "text-[1.15em] font-semibold",
];

function Label({ node, heading }: { node: TreeNode; heading?: string }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <div className="min-w-0">
          <span className={heading}>{node.name}</span>
          {node.subtitle && (
            <p className="text-[0.875em]">{node.subtitle}</p>
          )}
        </div>
        {node.meta && (
          <span className="text-[0.875em]">{node.meta}</span>
        )}
      </div>
      {node.description && (
        <p className="leading-relaxed">
          {node.description}
        </p>
      )}
    </div>
  );
}

function Node({ node, depth }: { node: TreeNode; depth: number }) {
  if (!node.children) {
    return (
      <li className={ROW}>
        <span aria-hidden className={SLOT}>
          -
        </span>
        <Label node={node} />
      </li>
    );
  }

  const heading = HEADINGS[Math.min(depth, HEADINGS.length - 1)];

  return (
    <li>
      <div className="flex gap-2 px-2 py-1">
        {/* Every category has a dash. The top folder, the school, doesn't. */}
        {depth > 0 && (
          <span aria-hidden className={cn(SLOT, heading)}>
            -
          </span>
        )}
        <Label node={node} heading={heading} />
      </div>
      {/* Indented to show what belongs to the folder. */}
      <ul className={cn("space-y-0.5", depth > 0 ? "ml-6" : "ml-4")}>
        {node.children.map((child, index) => (
          <Node
            key={`${child.name}-${index}`}
            node={child}
            depth={depth + 1}
          />
        ))}
      </ul>
    </li>
  );
}

export function FileTree({
  data,
  className,
}: {
  data: TreeNode[];
  className?: string;
}) {
  return (
    <ul className={cn("-mx-2 space-y-0.5 font-sans text-foreground", className)}>
      {data.map((node, index) => (
        <Node key={`${node.name}-${index}`} node={node} depth={0} />
      ))}
    </ul>
  );
}
