import Link from "next/link";

export default function NotFound() {
  return (
    <main className="ft mx-auto flex min-h-dvh max-w-[520px] flex-col justify-center px-8">
      <h1 className="text-[31px] leading-[1.1] font-semibold tracking-[-0.03em] text-(--ink)">Not found</h1>
      <p className="mt-3 text-[14.5px] leading-[1.5] text-(--ink3)">No page here.</p>
      <Link href="/" className="gbtn mt-6 inline-flex h-10 w-fit items-center rounded-[10px] px-4 text-[14px] font-medium">
        Home
      </Link>
    </main>
  );
}