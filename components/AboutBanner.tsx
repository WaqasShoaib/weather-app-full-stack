export default function AboutBanner() {
  return (
    <footer className="mt-16 pt-8 border-t border-hairline">
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 md:gap-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center bg-ink text-paper font-display font-bold text-lg">
            WS
          </div>
          <div>
            <p className="font-display font-semibold text-ink">Waqas Shoaib</p>
            <p className="label mt-1">AI Engineer Intern · Assessment</p>
          </div>
        </div>

        <div className="md:border-l md:border-hairline md:pl-10">
          <p className="label mb-3">About PM Accelerator</p>
          <p className="text-sm text-ink-muted leading-relaxed max-w-2xl">
            <strong className="text-ink font-semibold">Product Manager Accelerator</strong>{' '}is the world&apos;s leading community for
            product managers, designed to help aspiring and experienced PMs land top-tier roles at FAANG and high-growth companies.
            PM Accelerator provides mentorship from industry experts, real-world PM projects, interview coaching, and a global
            network of 20,000+ product professionals.
          </p>
          <a
            href="https://www.linkedin.com/school/product-manager-accelerator/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-4 label hover:text-ink transition-colors"
            style={{ color: 'var(--accent)' }}
          >
            View on LinkedIn →
          </a>
        </div>
      </div>
    </footer>
  )
}
