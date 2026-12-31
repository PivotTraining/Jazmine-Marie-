/** The bar with the page's name, like the one over the Feed in Circle. */
export function PageBar({ title, note, children }: { title: string; note?: string; children?: React.ReactNode }) {
  return (
    <header className="flex min-h-[4.5rem] shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-berry-200 bg-white px-4 py-4 sm:px-8">
      <div className="min-w-0">
        <h1 className="text-[1.6rem] leading-tight sm:text-3xl">{title}</h1>
        {note && <p className="mt-1 text-[0.95rem] text-berry-500">{note}</p>}
      </div>
      {children}
    </header>
  );
}

/** The width and spacing every page in the community shares, apart from the chats. */
export function Page({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return <div className={`mx-auto space-y-6 px-4 py-6 sm:px-8 sm:py-8 ${wide ? "max-w-6xl" : "max-w-3xl"}`}>{children}</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card px-6 py-14 text-center text-berry-500">{children}</div>;
}
