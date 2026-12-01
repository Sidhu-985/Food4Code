// Instant placeholders shown by Next.js `loading.js` files while a page streams in.
// Pure markup + CSS (no JS), so they appear even before the page's scripts download.

function SlowNote() {
  return (
    <p
      className="mt-6 text-center text-xs text-ink/40 opacity-0"
      style={{ animation: "fadeInLate 0.4s ease 5s forwards" }}
    >
      <span className="mr-1 inline-block animate-bounce" aria-hidden>
        🥥
      </span>
      Still loading. Slow connections can take a little longer.
      <style>{`@keyframes fadeInLate { to { opacity: 1 } }`}</style>
    </p>
  );
}

export function MenuSkeleton({ hero = "short" }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      {hero === "cover" ? (
        <div className="px-4 pt-4">
          <div className="skeleton mx-auto h-56 max-w-6xl rounded-[2rem] md:h-72" />
        </div>
      ) : (
        <div className="mx-auto flex max-w-xl flex-col items-center gap-3 px-4 py-14">
          <div className="skeleton h-10 w-3/4 rounded-full" />
          <div className="skeleton h-10 w-1/2 rounded-full" />
          <div className="skeleton mt-2 h-4 w-2/3 rounded-full" />
        </div>
      )}
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6">
        <div className="skeleton mx-auto h-12 max-w-xl rounded-full" />
        <div className="mx-auto mt-8 flex max-w-xl justify-center gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-9 w-20 rounded-full" />
          ))}
        </div>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5">
              <div className="skeleton h-44" />
              <div className="space-y-3 p-5">
                <div className="skeleton h-4 w-2/3 rounded-full" />
                <div className="skeleton h-3 w-1/3 rounded-full" />
                <div className="skeleton h-10 rounded-full" />
              </div>
            </div>
          ))}
        </div>
        <SlowNote />
      </div>
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="mx-auto max-w-6xl px-4 py-14">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
        <div className="skeleton h-10 w-3/4 rounded-full" />
        <div className="skeleton h-4 w-2/3 rounded-full" />
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="overflow-hidden rounded-3xl bg-white ring-1 ring-ink/5">
            <div className="skeleton h-40" />
            <div className="space-y-2 p-5 pt-7">
              <div className="skeleton h-5 w-1/2 rounded-full" />
              <div className="skeleton h-3 w-1/3 rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <SlowNote />
    </div>
  );
}

export function ListSkeleton({ rows = 4, narrow = true }) {
  return (
    <div aria-busy="true" aria-label="Loading" className={`mx-auto px-4 py-10 ${narrow ? "max-w-3xl" : "max-w-6xl"}`}>
      <div className="skeleton h-10 w-48 rounded-full" />
      <div className="mt-8 flex flex-col gap-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-ink/5">
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-1/2 rounded-full" />
              <div className="skeleton h-3 w-2/3 rounded-full" />
            </div>
            <div className="skeleton h-7 w-24 rounded-full" />
          </div>
        ))}
      </div>
      <SlowNote />
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="mx-auto max-w-6xl px-4 py-10">
      <div className="skeleton h-10 w-40 rounded-full" />
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {[0, 1, 2].map((c) => (
          <div key={c} className="space-y-3 rounded-3xl bg-ink/[0.03] p-3">
            <div className="skeleton h-6 w-1/3 rounded-full" />
            {[0, 1].map((i) => (
              <div key={i} className="skeleton h-36 rounded-2xl" />
            ))}
          </div>
        ))}
      </div>
      <SlowNote />
    </div>
  );
}
