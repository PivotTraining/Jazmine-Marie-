/** The width and spacing every page in the community shares, apart from the chat. */
export function Page({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return <div className={`mx-auto space-y-6 px-4 py-6 sm:px-8 sm:py-10 ${wide ? "max-w-6xl" : "max-w-3xl"}`}>{children}</div>;
}

export function PageTitle({ children, note, asWritten = false }: { children: React.ReactNode; note?: string; asWritten?: boolean }) {
  return (
    <header>
      <h1 className={`display ${asWritten ? "display-as-written" : ""} text-4xl text-pink-600 sm:text-5xl`}>{children}</h1>
      {note && <p className="mt-2 max-w-xl text-lg text-berry-700">{note}</p>}
    </header>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card px-6 py-10 text-center font-semibold text-berry-700">{children}</div>;
}
