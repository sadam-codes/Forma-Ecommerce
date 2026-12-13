interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label: string;
}

export function Pagination({ page, totalPages, onChange, label }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-[#526b44] [&>button]:rounded [&>button]:border [&>button]:border-[#dce2d2] [&>button]:bg-surface [&>button]:px-4 [&>button]:py-3 [&>button:disabled]:cursor-default [&>button:disabled]:opacity-40">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span>Page {page} of {totalPages}</span>
      <button disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}
