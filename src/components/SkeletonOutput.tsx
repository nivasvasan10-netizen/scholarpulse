export function SkeletonOutput() {
  return (
    <div
      className="p-6 sm:p-8 space-y-8"
      aria-busy="true"
      aria-label="Generating study guide"
    >
      {/* Header Skeleton */}
      <div className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="h-3.5 w-44 rounded skeleton-shimmer" />
        <div className="h-8 w-3/4 max-w-md rounded-md skeleton-shimmer" />
        <div className="flex gap-2 pt-2">
          <div className="h-8 w-24 rounded-md skeleton-shimmer" />
          <div className="h-8 w-28 rounded-md skeleton-shimmer" />
          <div className="h-8 w-24 rounded-md skeleton-shimmer" />
        </div>
      </div>

      {/* Executive Summary Skeleton */}
      <div className="space-y-3">
        <div className="h-4 w-36 rounded skeleton-shimmer" />
        <div className="h-4 w-full rounded skeleton-shimmer" />
        <div className="h-4 w-11/12 rounded skeleton-shimmer" />
        <div className="h-4 w-4/5 rounded skeleton-shimmer" />
      </div>

      {/* Takeaways Grid Skeleton */}
      <div className="space-y-3 pt-2">
        <div className="h-4 w-32 rounded skeleton-shimmer" />
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-5 h-5 rounded skeleton-shimmer shrink-0 mt-0.5" />
              <div className="h-4 w-full rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Key Terms Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 rounded-lg border border-slate-200/80 dark:border-slate-800 space-y-2.5"
          >
            <div className="h-4 w-1/2 rounded skeleton-shimmer" />
            <div className="h-3.5 w-full rounded skeleton-shimmer" />
            <div className="h-3.5 w-5/6 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}
