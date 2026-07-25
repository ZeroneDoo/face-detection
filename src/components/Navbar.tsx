import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-black/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-zinc-900 dark:bg-white">
            <svg
              className="size-4 text-white dark:text-zinc-900"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 15c6.667-6 13.333 0 20-6" />
              <path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993" />
              <path d="M15 22c-1.798-1.998-2.518-3.995-2.807-5.993" />
              <path d="M3 3l18 18" />
              <circle cx="12" cy="11" r="1" />
            </svg>
          </div>
          <span className="text-lg font-semibold tracking-tight">FaceDetect</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-zinc-600 sm:flex dark:text-zinc-400">
          <Link
            href="/demo"
            className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Live Demo
          </Link>
          <a href="#features" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
            Features
          </a>
          <a href="#contact" className="transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
            Contact
          </a>
        </div>

        <a
          href="#"
          className="inline-flex h-9 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Get Started
        </a>
      </div>
    </nav>
  );
}
