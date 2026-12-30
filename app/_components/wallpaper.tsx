import { Keyboard } from "@/components/ui/hairline-keyboard";

/**
 * The desktop behind the windows. It must sit among them rather than behind
 * the whole page, so that the keys still get the pointer where no window is.
 */
export function Wallpaper() {
  return (
    <div className="@container-size absolute inset-0 -z-10 flex items-center justify-center">
      {/* The figure is 5:4, so this is the largest size that fits. */}
      <Keyboard
        label="Decorative keyboard that responds to the pointer"
        className="w-[min(100cqw,125cqh)] [--hairline-plate:var(--background)]"
      />
    </div>
  );
}
