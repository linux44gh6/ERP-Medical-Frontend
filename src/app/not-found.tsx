import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
      <p className="font-mono text-sm font-semibold text-[#0F9D8A]">404</p>
      <h1 className="mt-2 text-2xl font-bold text-[#142D4E]">Page Not Found</h1>
      <p className="mt-2 max-w-md text-xs text-slate-500">
        The requested ERP module or patient record could not be located.
      </p>
      <Link
        href="/"
        className="mt-5 rounded-xl bg-[#0F9D8A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C8272]"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}
