import ReceiptPrinter from "@/components/ui/kokonut-receipt-printer";
import { instructions, profile } from "../_data/profile";

// Barcode bar widths, fixed so server and browser agree.
const BARS = [
  2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1,
  3, 1, 1, 2, 2, 1, 1, 3, 1, 2,
];

function Rule() {
  return (
    <p
      aria-hidden="true"
      className="my-1.5 overflow-hidden whitespace-nowrap text-zinc-400"
    >
      {"- ".repeat(40)}
    </p>
  );
}

/** How to use this site, printed as a receipt. */
export function Info() {
  return (
    <ReceiptPrinter label="How to use this site">
      <div className="px-5 pt-4 pb-4 font-mono text-[0.6875rem] leading-[0.9375rem] text-zinc-800">
        <p className="text-center text-xs font-semibold tracking-[0.2em] uppercase">
          {profile.name}
        </p>
        <p className="text-center text-zinc-500">User guide</p>

        {instructions.map(({ heading, rows }) => (
          <section key={heading}>
            <Rule />
            <h3 className="font-semibold uppercase">{heading}</h3>
            <dl>
              {rows.map(([action, result]) => (
                <div key={action} className="flex justify-between gap-3">
                  <dt>{action}</dt>
                  <dd className="text-right text-zinc-500">{result}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        <Rule />
        <div aria-hidden="true" className="mt-3 flex h-7 justify-center gap-px">
          {BARS.map((width, i) => (
            <span
              key={i}
              className={i % 2 ? "bg-transparent" : "bg-zinc-800"}
              style={{ width }}
            />
          ))}
        </div>
        <p className="mt-2 text-center text-zinc-500">Enjoy :)</p>
      </div>
    </ReceiptPrinter>
  );
}
