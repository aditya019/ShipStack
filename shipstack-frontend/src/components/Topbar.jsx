export default function Topbar() {
  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4 md:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">ShipStack Dashboard</h1>
          <p className="text-sm text-slate-500">Deploy and manage your applications</p>
        </div>
      </div>
    </header>
  )
}