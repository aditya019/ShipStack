import { useEffect, useMemo, useState } from 'react'
import api from '../lib/api'
import LoadingOverlay from '../components/LoadingOverlay'

export default function DashboardPage() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('Processing...')

  const [logsModalOpen, setLogsModalOpen] = useState(false)
  const [logsLoading, setLogsLoading] = useState(false)
  const [logsData, setLogsData] = useState(null)

  const [scaleModalOpen, setScaleModalOpen] = useState(false)
  const [scaleTargetApp, setScaleTargetApp] = useState(null)
  const [scaleReplicas, setScaleReplicas] = useState(1)

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteTargetApp, setDeleteTargetApp] = useState(null)

  const [lastUpdated, setLastUpdated] = useState(null)

  const MIN_REPLICAS = 1
  const MAX_REPLICAS = 8

  const GRAFANA_BASE_URL = 'http://localhost:3000'
  const GRAFANA_DASHBOARD_UID = 'ads98gm'

  const fetchApps = async (showInitialLoader = false) => {
    try {
      if (showInitialLoader) setLoading(true)
      setError('')
      const response = await api.get('/apps')
      setApps(response.data)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.response?.data || 'Failed to fetch apps')
    } finally {
      if (showInitialLoader) setLoading(false)
    }
  }

  useEffect(() => {
    fetchApps(true)
  }, [])

  useEffect(() => {
    if (apps.length === 0) return

    const hasDeployingApps = apps.some((app) => app.status === 'DEPLOYING')
    const intervalMs = hasDeployingApps ? 3000 : 15000

    const interval = setInterval(() => {
      fetchApps(false)
    }, intervalMs)

    return () => clearInterval(interval)
  }, [apps])

  const summary = useMemo(() => {
    const total = apps.length
    const running = apps.filter((app) => app.status === 'RUNNING').length
    const stopped = apps.filter((app) => app.status === 'STOPPED').length
    const failed = apps.filter((app) => app.status === 'FAILED').length

    return { total, running, stopped, failed }
  }, [apps])

  const openDeleteModal = (app) => {
    setDeleteTargetApp(app)
    setDeleteModalOpen(true)
  }

  const closeDeleteModal = () => {
    setDeleteTargetApp(null)
    setDeleteModalOpen(false)
  }

  const confirmDelete = async () => {
    if (!deleteTargetApp) return

    try {
      setActionLoadingId(deleteTargetApp.id)
      setActionMessage(`Deleting ${deleteTargetApp.name}...`)
      await api.delete(`/apps/${deleteTargetApp.id}`)
      closeDeleteModal()
      await fetchApps(false)
    } catch (err) {
      alert(err.response?.data || 'Failed to delete app')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleStop = async (id, name) => {
    try {
      setActionLoadingId(id)
      setActionMessage(`Stopping ${name}...`)
      await api.post(`/apps/${id}/stop`)
      await fetchApps(false)
    } catch (err) {
      alert(err.response?.data || 'Failed to stop app')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleStart = async (id, name) => {
    try {
      setActionLoadingId(id)
      setActionMessage(`Starting ${name}...`)
      await api.post(`/apps/${id}/start`)
      await fetchApps(false)
    } catch (err) {
      alert(err.response?.data || 'Failed to start app')
    } finally {
      setActionLoadingId(null)
    }
  }

  const openScaleModal = (app) => {
    setScaleTargetApp(app)
    setScaleReplicas(
      Math.min(MAX_REPLICAS, Math.max(MIN_REPLICAS, app.replicas || MIN_REPLICAS))
    )
    setScaleModalOpen(true)
  }

  const closeScaleModal = () => {
    setScaleTargetApp(null)
    setScaleModalOpen(false)
  }

  const confirmScale = async () => {
    if (!scaleTargetApp) return

    const replicas = Math.min(
      MAX_REPLICAS,
      Math.max(MIN_REPLICAS, Number(scaleReplicas))
    )

    try {
      setActionLoadingId(scaleTargetApp.id)
      setActionMessage(`Scaling ${scaleTargetApp.name}...`)
      await api.post(`/apps/${scaleTargetApp.id}/scale`, {
        replicas,
      })
      closeScaleModal()
      await fetchApps(false)
    } catch (err) {
      alert(err.response?.data || 'Failed to scale app')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleViewLogs = async (id) => {
    try {
      setLogsLoading(true)
      setLogsModalOpen(true)
      const response = await api.get(`/apps/${id}/logs?tail=200`)
      setLogsData(response.data)
    } catch (err) {
      setLogsData({
        appName: 'Unknown App',
        podName: '',
        logs: err.response?.data || 'Failed to fetch logs',
        tailLines: 200,
      })
    } finally {
      setLogsLoading(false)
    }
  }

  const handleCopyLogs = async () => {
    if (!logsData?.logs) return

    try {
      await navigator.clipboard.writeText(logsData.logs)
      alert('Logs copied to clipboard')
    } catch {
      alert('Failed to copy logs')
    }
  }

  const closeLogsModal = () => {
    setLogsModalOpen(false)
    setLogsData(null)
  }

  const getStatusClasses = (status) => {
    switch (status) {
      case 'RUNNING':
        return 'bg-emerald-50 text-emerald-700'
      case 'STOPPED':
        return 'bg-amber-50 text-amber-700'
      case 'FAILED':
        return 'bg-red-50 text-red-700'
      case 'DEPLOYING':
        return 'bg-sky-50 text-sky-700'
      default:
        return 'bg-slate-100 text-slate-700'
    }
  }

  const formatLastUpdated = () => {
    if (!lastUpdated) return 'Not updated yet'
    return lastUpdated.toLocaleTimeString()
  }

  const handleViewMetrics = (app) => {
    if (app.status !== 'RUNNING') return

    const url =
      `${GRAFANA_BASE_URL}/d/${GRAFANA_DASHBOARD_UID}/ShipStack-Monitoring` +
      `?var-namespace=${encodeURIComponent(app.namespace)}` +
      `&var-deployment=${encodeURIComponent(app.deploymentName)}`

    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      <LoadingOverlay show={actionLoadingId !== null} message={actionMessage} />

      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Total Apps</p>
            <h2 className="mt-2 text-3xl font-bold">{summary.total}</h2>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Running</p>
            <h2 className="mt-2 text-3xl font-bold">{summary.running}</h2>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Stopped</p>
            <h2 className="mt-2 text-3xl font-bold">{summary.stopped}</h2>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Failed</p>
            <h2 className="mt-2 text-3xl font-bold">{summary.failed}</h2>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Your Applications</h3>
              <p className="mt-1 text-sm text-slate-500">
                View and manage all your deployed apps.
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Live status enabled • Last updated at {formatLastUpdated()}
              </p>
            </div>

            <button
              onClick={() => fetchApps(false)}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading apps...</p>
          ) : error ? (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          ) : apps.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center">
              <p className="text-base font-medium text-slate-700">No apps deployed yet</p>
              <p className="mt-2 text-sm text-slate-500">
                Go to Deploy App and launch your first container.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 items-stretch xl:grid-cols-2">
              {apps.map((app) => {
                const isRunning = app.status === 'RUNNING'
                const isStopped = app.status === 'STOPPED'
                const isDeploying = app.status === 'DEPLOYING'
                const isBusy = actionLoadingId === app.id

                return (
                  <div
                    key={app.id}
                    className="flex h-full flex-col rounded-3xl border border-slate-200 p-5 transition hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-lg font-semibold text-slate-900">{app.name}</h4>
                        <p className="mt-1 text-sm text-slate-500">{app.dockerImage}</p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </div>

                    <div className="mt-5 flex-1">
                      <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                        <div>
                          <span className="font-medium text-slate-800">Replicas:</span> {app.replicas}
                        </div>
                        <div>
                          <span className="font-medium text-slate-800">Port:</span> {app.containerPort}
                        </div>

                        <div>
                          <span className="font-medium text-slate-800">Healthy Replicas:</span>{' '}
                          {app.runningReplicas ?? 0}
                        </div>
                        <div>
                          <span className="font-medium text-slate-800">Failing Replicas:</span>{' '}
                          {app.failingReplicas ?? 0}
                        </div>

                        <div className="sm:col-span-2">
                          <span className="font-medium text-slate-800">URL:</span>{' '}
                          {app.url && app.status === 'RUNNING' ? (
                            <a
                              href={app.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-600 hover:text-sky-700"
                            >
                              Open App
                            </a>
                          ) : (
                            <span className="cursor-not-allowed text-slate-400 opacity-50">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 min-h-[76px]">
                        {app.lastError ? (
                          <div
                            title={app.lastError}
                            className="rounded-2xl bg-red-50 px-3 py-2 text-red-600"
                          >
                            <span className="font-medium">Last Error:</span>{' '}
                            <span className="block truncate">{app.lastError}</span>
                          </div>
                        ) : (
                          <div className="rounded-2xl px-3 py-2 text-transparent select-none">
                            placeholder
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        onClick={() => handleStart(app.id, app.name)}
                        disabled={isBusy || isRunning || isDeploying}
                        className="rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Start
                      </button>

                      <button
                        onClick={() => handleStop(app.id, app.name)}
                        disabled={isBusy || isStopped || isDeploying}
                        className="rounded-2xl bg-amber-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Stop
                      </button>

                      <button
                        onClick={() => openScaleModal(app)}
                        disabled={isBusy || isDeploying}
                        className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Scale
                      </button>

                      <button
                        onClick={() => handleViewLogs(app.id)}
                        disabled={isBusy}
                        className="rounded-2xl bg-slate-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Logs
                      </button>

                      <button
                        onClick={() => handleViewMetrics(app)}
                        disabled={app.status !== 'RUNNING' || isBusy}
                        className="rounded-2xl bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Metrics
                      </button>

                      <button
                        onClick={() => openDeleteModal(app)}
                        disabled={isBusy}
                        className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {logsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
          <div className="w-full max-w-4xl rounded-3xl bg-white shadow-xl ring-1 ring-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {logsData?.appName || 'Application Logs'}
                </h3>
                <p className="text-sm text-slate-500">
                  Pod: {logsData?.podName || 'Loading...'} • Last {logsData?.tailLines || 200} lines
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLogs}
                  className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700"
                >
                  Copy Logs
                </button>

                <button
                  onClick={closeLogsModal}
                  className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="max-h-[70vh] overflow-auto px-6 py-4">
              {logsLoading ? (
                <p className="text-sm text-slate-500">Loading logs...</p>
              ) : (
                <pre className="whitespace-pre-wrap break-words rounded-2xl bg-slate-950 p-4 text-sm text-slate-100">
                  {logsData?.logs || 'No logs available.'}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}

      {scaleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Scale App</h3>
            <p className="mt-1 text-sm text-slate-500">
              Update replicas for <span className="font-medium">{scaleTargetApp?.name}</span>.
            </p>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Replicas
              </label>
              <input
                type="number"
                min={MIN_REPLICAS}
                max={MAX_REPLICAS}
                value={scaleReplicas}
                onChange={(e) => {
                  const value = e.target.value

                  if (value === '') {
                    setScaleReplicas('')
                    return
                  }

                  const numericValue = Number(value)
                  setScaleReplicas(
                    Math.min(MAX_REPLICAS, Math.max(MIN_REPLICAS, numericValue))
                  )
                }}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
              />
              <p className="mt-2 text-xs text-slate-500">
                Replicas must be between {MIN_REPLICAS} and {MAX_REPLICAS}.
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={closeScaleModal}
                className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmScale}
                className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Delete App</h3>
            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to delete{' '}
              <span className="font-medium text-slate-800">{deleteTargetApp?.name}</span>?
              This action will remove its Kubernetes resources.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={closeDeleteModal}
                className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                className="rounded-2xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}