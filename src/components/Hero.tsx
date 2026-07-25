export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-2 lg:py-32">
        {/* Text side */}
        <div className="flex flex-col justify-center gap-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Advanced Face Detection,{" "}
              <span className="text-zinc-500 dark:text-zinc-400">Made Simple</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              Real-time face detection and analysis powered by cutting-edge AI.
              Accurate, private, and built for developers.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <a
              href="#"
              className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Get Started Free
            </a>
            <a
              href="#features"
              className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-200 bg-transparent px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Learn More
            </a>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500">
            <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              <path d="M8 12l2 2 4-4" />
            </svg>
            No credit card required · 99.9% uptime
          </p>
        </div>

        {/* Visual side */}
        <div className="relative flex items-center justify-center">
          <div className="relative aspect-square w-full max-w-md rounded-2xl border border-zinc-200 bg-zinc-50 p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
            {/* Camera UI mockup */}
            <div className="relative h-full w-full overflow-hidden rounded-xl bg-zinc-800 dark:bg-zinc-950">
              {/* Scan overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Face outline */}
                  <svg
                    className="size-48 text-white/30"
                    viewBox="0 0 200 200"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <ellipse cx="100" cy="95" rx="55" ry="65" />
                    <circle cx="75" cy="85" r="6" />
                    <circle cx="125" cy="85" r="6" />
                    <path d="M75 120 Q100 140 125 120" strokeWidth="2" />
                  </svg>
                  {/* Corner brackets */}
                  <div className="absolute left-0 top-0 size-12 border-l-3 border-t-3 border-emerald-400 rounded-tl" />
                  <div className="absolute right-0 top-0 size-12 border-r-3 border-t-3 border-emerald-400 rounded-tr" />
                  <div className="absolute bottom-0 left-0 size-12 border-l-3 border-b-3 border-emerald-400 rounded-bl" />
                  <div className="absolute bottom-0 right-0 size-12 border-r-3 border-b-3 border-emerald-400 rounded-br" />
                  {/* Scan line */}
                  <div className="absolute left-0 right-0 h-px bg-emerald-400/60 animate-scan" />
                </div>
              </div>
              {/* Bottom bar */}
              <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 bg-gradient-to-t from-zinc-900/80 to-transparent p-4 pt-8">
                <div className="size-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-medium text-white">DETECTING</span>
              </div>
            </div>
          </div>
          {/* Decorative dots */}
          <div className="absolute -right-4 -top-4 size-24 rounded-full border border-zinc-200 dark:border-zinc-700" />
          <div className="absolute -bottom-2 -left-2 size-16 rounded-full border border-zinc-200 dark:border-zinc-700" />
        </div>
      </div>
    </section>
  );
}
