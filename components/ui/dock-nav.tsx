"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  type ComponentPropsWithoutRef,
  Fragment,
  type ReactNode,
  useState,
} from "react";

const DOCK_EASE = [0.16, 1, 0.3, 1] as const;
const DOCK_DURATION = 0.5;

const DOCK_WIDTH = {
  base: "3.25rem",
  far: "3.9rem",
  close: "4.55rem",
  active: "5.2rem",
} as const;

// Icons are centred in the dock, so each would grow both ways on hover. Lifting
// it by half of what it gains keeps its bottom edge still.
const DOCK_LIFT = {
  [DOCK_WIDTH.base]: "0rem",
  [DOCK_WIDTH.far]: "-0.325rem",
  [DOCK_WIDTH.close]: "-0.65rem",
  [DOCK_WIDTH.active]: "-0.975rem",
} as const;

const dockNavVariants = cva("w-full", {
  variants: {
    align: {
      center: "",
      start: "",
      end: "",
    },
  },
  defaultVariants: {
    align: "center",
  },
});

const dockNavListVariants = cva(
  "mx-auto mb-0 flex h-[4.5rem] w-fit max-w-full list-none flex-row items-center justify-center liquid-glass rounded-3xl px-2 py-0 text-[clamp(0.875rem,1.4vw,1.125rem)]",
  {
    variants: {
      align: {
        center: "justify-center",
        start: "justify-start",
        end: "justify-end",
      },
    },
    defaultVariants: {
      align: "center",
    },
  }
);

const dockNavItemVariants = cva(
  "relative flex min-w-0 items-center justify-center"
);

const dockNavLinkVariants = cva(
  "relative z-[1] flex h-full w-full items-center justify-center px-[0.35em] py-0"
);

const dockNavIconVariants = cva("h-full w-full object-contain");

const dockNavTooltipVariants = cva(
  "pointer-events-none absolute top-0 z-0 whitespace-nowrap rounded-[0.25em] bg-neutral-100 px-[0.5em] py-[0.4em] font-normal text-[1em] dark:bg-neutral-800"
);

function getItemWidth(index: number, hoveredIndex: number | null) {
  if (hoveredIndex === null) {
    return DOCK_WIDTH.base;
  }

  const distance = Math.abs(index - hoveredIndex);

  if (distance === 0) {
    return DOCK_WIDTH.active;
  }

  if (distance === 1) {
    return DOCK_WIDTH.close;
  }

  if (distance === 2) {
    return DOCK_WIDTH.far;
  }

  return DOCK_WIDTH.base;
}

export interface DockNavItem {
  /** Marks the current entry for assistive technology. */
  active?: boolean;
  /** Accessible label for the icon image. */
  alt?: string;
  /** Draws a vertical divider to the left of this entry. */
  dividerBefore?: boolean;
  /** Link destination. Paths starting with "/" navigate in the same tab. */
  href?: string;
  /** Custom icon node. Used when `iconSrc` is not provided. */
  icon?: ReactNode;
  /** Remote or local image URL for the dock icon. */
  iconSrc?: string;
  /** Visible tooltip label. */
  label: string;
  /** Shows a dot under the icon. */
  running?: boolean;
  /** Called when an internal link is clicked. */
  onSelect?: () => void;
}

export interface DockNavProps
  extends Omit<ComponentPropsWithoutRef<"nav">, "children">,
    VariantProps<typeof dockNavVariants> {
  /** Animation duration in seconds. */
  duration?: number;
  /** Dock entries rendered left to right. */
  items: DockNavItem[];
}

function DockNavItemIcon({
  alt,
  icon,
  iconSrc,
  label,
}: Pick<DockNavItem, "alt" | "icon" | "iconSrc" | "label">) {
  if (icon) {
    return <span className={dockNavIconVariants()}>{icon}</span>;
  }

  if (iconSrc) {
    return (
      <Image
        alt={alt ?? label}
        className={dockNavIconVariants()}
        height={64}
        src={iconSrc}
        width={64}
      />
    );
  }

  return null;
}

function DockNav({
  align = "center",
  className,
  duration = DOCK_DURATION,
  items,
  ...props
}: DockNavProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : {
        duration,
        ease: DOCK_EASE,
      };

  return (
    <nav className={cn(dockNavVariants({ align, className }))} {...props}>
      {/* Bends whatever is behind the dock. Used by .liquid-glass. */}
      <svg aria-hidden className="absolute size-0">
        <filter
          id="liquid-glass-refraction"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.012"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2" result="ripple" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="ripple"
            scale="48"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <ul data-dock className={dockNavListVariants({ align })}>
        {items.map((item, index) => {
          const isHovered = hoveredIndex === index;
          const itemKey = `${item.label}-${item.href ?? index}`;
          const internal = item.href?.startsWith("/") ?? false;
          const external = Boolean(item.href) && !internal;

          const linkProps = {
            "aria-current": item.active ? ("page" as const) : undefined,
            "aria-label": item.label,
            // Where the window of the same address minimizes to.
            "data-dock-id": item.href,
            className: dockNavLinkVariants(),
            onBlur: () => {
              setHoveredIndex(null);
            },
            onFocus: () => {
              setHoveredIndex(index);
            },
          };
          const iconNode = (
            <DockNavItemIcon
              alt={item.alt}
              icon={item.icon}
              iconSrc={item.iconSrc}
              label={item.label}
            />
          );

          return (
            <Fragment key={itemKey}>
              {item.dividerBefore && (
                <li
                  aria-hidden
                  className="mx-1.5 h-12 w-px shrink-0 bg-foreground/25"
                />
              )}
              <motion.li
                animate={{
                  width: getItemWidth(index, hoveredIndex),
                  y: DOCK_LIFT[getItemWidth(index, hoveredIndex)],
                }}
                className={dockNavItemVariants()}
                initial={false}
                onMouseEnter={() => {
                  setHoveredIndex(index);
                }}
                onMouseLeave={() => {
                  setHoveredIndex(null);
                }}
                transition={transition}
              >
                {internal ? (
                  <Link
                    {...linkProps}
                    href={item.href!}
                    onClick={item.onSelect}
                  >
                    {iconNode}
                  </Link>
                ) : (
                  <a
                    {...linkProps}
                    href={item.href ?? "#"}
                    onClick={(event) => {
                      if (!item.href) {
                        event.preventDefault();
                      }
                    }}
                    rel={external ? "noopener noreferrer" : undefined}
                    target={external ? "_blank" : undefined}
                  >
                    {iconNode}
                  </a>
                )}
                {item.running && (
                  <span
                    aria-hidden
                    className="absolute -bottom-2 size-1 rounded-full bg-foreground/70"
                  />
                )}
                <motion.div
                  animate={{
                    opacity: isHovered ? 1 : 0,
                    y: isHovered ? "-140%" : "-80%",
                  }}
                  aria-hidden
                  className={dockNavTooltipVariants()}
                  initial={false}
                  transition={transition}
                >
                  <div>{item.label}</div>
                </motion.div>
              </motion.li>
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}

export {
  DockNav,
  dockNavIconVariants,
  dockNavItemVariants,
  dockNavLinkVariants,
  dockNavListVariants,
  dockNavTooltipVariants,
  dockNavVariants,
};

export default DockNav;
