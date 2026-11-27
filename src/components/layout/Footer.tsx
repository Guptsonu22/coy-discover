export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/50 py-6 text-sm text-muted-foreground">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-8">
        <p className="text-center sm:text-left">
          &copy; 2026 Coy Discover. All rights reserved.
        </p>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Built with Next.js, TypeScript, Tailwind CSS, Prisma &amp; SQLite</span>
        </p>
      </div>
    </footer>
  );
}
