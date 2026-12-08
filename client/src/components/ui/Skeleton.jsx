export const Skeleton = ({ className = '' }) => (
  <div
    className={`skeleton-shimmer rounded-lg bg-[#F2F3F5] ${className}`}
    aria-hidden="true"
  />
);

export const TableSkeleton = ({ columnsCount = 6, rows = 6 }) => (
  <>
    {Array.from({ length: rows }).map((_, rIdx) => (
      <tr key={rIdx} className="border-b border-[#E8E9EC] last:border-0">
        {Array.from({ length: columnsCount }).map((__, cIdx) => (
          <td key={cIdx} className="px-3.5 py-3.5">
            <div className="space-y-1.5">
              <Skeleton
                className={`h-3.5 ${
                  cIdx === 0
                    ? 'w-28'
                    : cIdx === columnsCount - 1
                    ? 'w-16 ml-auto'
                    : 'w-24'
                }`}
              />
              {cIdx === 1 && <Skeleton className="h-2.5 w-36" />}
            </div>
          </td>
        ))}
      </tr>
    ))}
  </>
);

export const CardListSkeleton = ({ count = 4 }) => (
  <div className="space-y-4">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="bg-white rounded-2xl border border-[#E8E9EC] p-5 space-y-4 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3 w-64" />
          </div>
          <div className="flex flex-col sm:items-end gap-1.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-28" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((__, sIdx) => (
            <div
              key={sIdx}
              className="p-2.5 rounded-xl border border-[#E8E9EC] bg-[#F7F7F7] space-y-1.5"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const RouteSkeleton = () => (
  <div className="space-y-6 w-full max-w-screen-2xl mx-auto p-4 sm:p-6">
    {/* Header skeleton */}
    <div className="bg-white rounded-2xl border border-[#E8E9EC] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>
      <Skeleton className="h-10 w-36 rounded-xl" />
    </div>

    {/* 4 KPI Cards skeleton */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-[#E8E9EC] p-5 space-y-3 shadow-xs"
        >
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-5 w-24 rounded-md" />
        </div>
      ))}
    </div>

    {/* Table skeleton */}
    <div className="bg-white rounded-2xl border border-[#E8E9EC] overflow-hidden shadow-xs">
      <div className="px-5 py-4 border-b border-[#E8E9EC]">
        <Skeleton className="h-9 w-72 rounded-xl" />
      </div>
      <table className="w-full">
        <tbody>
          <TableSkeleton columnsCount={5} rows={5} />
        </tbody>
      </table>
    </div>
  </div>
);

export default Skeleton;
