export function HomeScreen() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-sm rounded-3xl border-2 border-coy-black bg-lavender p-8 coy-shadow-md">
        <h1 className="text-3xl font-black tracking-tight text-coy-black">
          Home
        </h1>
        <p className="mt-3 text-sm text-coy-muted leading-relaxed">
          This is a placeholder for Coy&apos;s existing home experience.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-coy-black bg-white px-4 py-1.5 text-xs font-semibold text-coy-black">
          <span className="h-2 w-2 rounded-full bg-coy-pink" />
          <span>Placeholder Tab</span>
        </div>
      </div>
    </div>
  );
}
