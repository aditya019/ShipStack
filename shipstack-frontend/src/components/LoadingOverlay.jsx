export default function LoadingOverlay({ show, message = 'Processing...' }) {
  if (!show) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl ring-1 ring-slate-200">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50">
          <span className="text-3xl">🚢</span>
        </div>

        <h3 className="text-lg font-semibold text-slate-900">ShipStack</h3>
        <p className="mt-2 text-sm text-slate-500">{message}</p>

        <div className="mt-6 flex justify-center">
          <div className="h-2 w-40 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-sky-600"></div>
          </div>
        </div>
      </div>
    </div>
  )
}