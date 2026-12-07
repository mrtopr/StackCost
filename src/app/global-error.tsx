"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7f3eb] text-[#181715] flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-[#e2d9c8] bg-[#fffdf8] p-8 text-center shadow-sm">
          <h1 className="font-editorial text-2xl font-bold">StackCost experienced an error</h1>
          <p className="mt-2 text-sm text-[#4a463f]">
            Please reload the page to restore the live cost index.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 rounded-xl bg-[#14532d] px-5 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
