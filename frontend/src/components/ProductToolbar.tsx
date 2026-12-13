import { AlignJustify, ChevronDown, Grid3X3, List } from "lucide-react";

export type ProductView = "grid" | "list" | "compact";
export type ProductSort =
  "relevant" | "price-low" | "price-high" | "name-asc" | "name-desc";

interface Props<T extends string> {
  view: ProductView;
  onViewChange: (view: ProductView) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  sort: T;
  onSortChange: (sort: T) => void;
  label?: string;
  sortOptions?: readonly { value: string; label: string }[];
}

const selectStyles = "flex items-center gap-3 text-xs tracking-wide text-[#7d8772] [&>span]:relative [&>span]:inline-flex [&>span]:items-center [&_select]:min-w-[76px] [&_select]:appearance-none [&_select]:rounded [&_select]:border [&_select]:border-[#dce2d2] [&_select]:bg-surface [&_select]:py-2.5 [&_select]:pr-8 [&_select]:pl-3.5 [&_select]:text-[#66755b] [&_svg]:pointer-events-none [&_svg]:absolute [&_svg]:right-3 [&_select:focus-visible]:outline-2 [&_select:focus-visible]:outline-[#8b9e7a]";

const views = [
  { value: "grid", label: "Grid view", icon: Grid3X3 },
  { value: "list", label: "List view", icon: List },
  { value: "compact", label: "Compact view", icon: AlignJustify },
] as const;

export function ProductToolbar<T extends string>({
  view,
  onViewChange,
  pageSize,
  onPageSizeChange,
  sort,
  onSortChange,
  label = "Products",
  sortOptions = [
    { value: "relevant", label: "Most relevant" },
    { value: "price-low", label: "Price: low to high" },
    { value: "price-high", label: "Price: high to low" },
    { value: "name-asc", label: "Name: A to Z" },
    { value: "name-desc", label: "Name: Z to A" },
  ],
}: Props<T>) {
  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-[#dfe4d5] py-5 md:gap-6">
      <div
        className="mr-auto flex items-center gap-2 md:mr-2.5 md:gap-3.5 [&>button]:grid [&>button]:size-9 [&>button]:place-items-center [&>button]:rounded [&>button]:text-[#8a927f] hover:[&>button]:bg-hover [&>button[aria-pressed=true]]:bg-hover [&>button[aria-pressed=true]]:text-ink"
        role="group"
        aria-label={`${label} layout`}
      >
        {views.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            aria-label={label}
            title={label}
            aria-pressed={view === value}
            onClick={() => onViewChange(value)}
          >
            <Icon size={21} strokeWidth={1.7} />
          </button>
        ))}
      </div>
      <label className={selectStyles}>
        Show
        <span>
          <select
            aria-label={`${label} per page`}
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
          >
            {[12, 24, 48, 96].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </span>
      </label>
      <label className={`${selectStyles} w-full justify-between md:w-auto [&>span]:flex-1 [&>span]:max-w-64 md:[&>span]:max-w-none [&_select]:w-full md:[&_select]:min-w-[220px]`}>
        Sort by:
        <span>
          <select
            aria-label={`Sort ${label.toLowerCase()}`}
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as T)
            }
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </span>
      </label>
    </div>
  );
}
