import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

export default function DeployPage() {
  const navigate = useNavigate()

  const MIN_REPLICAS = 1
  const MAX_REPLICAS = 8

  const [form, setForm] = useState({
    name: '',
    dockerImage: '',
    replicas: 1,
    containerPort: 80,
    envVars: [],
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]:
        name === 'replicas'
          ? value === ''
            ? ''
            : Math.min(MAX_REPLICAS, Math.max(MIN_REPLICAS, Number(value)))
          : name === 'containerPort'
          ? Number(value)
          : value,
    }))
  }

  const handleEnvVarChange = (index, field, value) => {
    const updated = [...form.envVars]
    updated[index] = {
      ...updated[index],
      [field]: value,
    }

    setForm((prev) => ({
      ...prev,
      envVars: updated,
    }))
  }

  const addEnvVar = () => {
    setForm((prev) => ({
      ...prev,
      envVars: [...prev.envVars, { key: '', value: '' }],
    }))
  }

  const removeEnvVar = (index) => {
    setForm((prev) => ({
      ...prev,
      envVars: prev.envVars.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const replicas = Math.min(
      MAX_REPLICAS,
      Math.max(MIN_REPLICAS, Number(form.replicas))
    )

    if (replicas < MIN_REPLICAS || replicas > MAX_REPLICAS) {
      setError(`Replicas must be between ${MIN_REPLICAS} and ${MAX_REPLICAS}`)
      return
    }

    setLoading(true)

    try {
      const cleanedEnvVars = form.envVars.filter(
        (env) => env.key.trim() && env.value.trim()
      )

      await api.post('/apps', {
        ...form,
        replicas,
        envVars: cleanedEnvVars,
      })

      navigate('/')
    } catch (err) {
      setError(err.response?.data || 'Failed to deploy app')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900">Deploy App</h2>
        <p className="mt-1 text-sm text-slate-500">
          Launch a new containerized application on ShipStack.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              App Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. nginx-demo"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Docker Image
            </label>
            <input
              name="dockerImage"
              value={form.dockerImage}
              onChange={handleChange}
              placeholder="e.g. nginxdemos/hello"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Replicas
              <span className="ml-2 text-xs font-normal text-slate-400">
                (max {MAX_REPLICAS})
              </span>
            </label>
            <input
              name="replicas"
              type="number"
              min={MIN_REPLICAS}
              max={MAX_REPLICAS}
              value={form.replicas}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
              required
            />
            <p className="mt-2 text-xs text-slate-500">
              Replicas must be between {MIN_REPLICAS} and {MAX_REPLICAS}.
            </p>
            {Number(form.replicas) >= MAX_REPLICAS && (
              <p className="mt-1 text-xs text-amber-500">
                ⚠️ Maximum replica limit reached ({MAX_REPLICAS})
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Container Port
            </label>
            <input
              name="containerPort"
              type="number"
              min="1"
              max="65535"
              value={form.containerPort}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
              required
            />
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-slate-800">Environment Variables</h3>
              <p className="text-sm text-slate-500">
                Add optional key-value pairs for your container.
              </p>
            </div>

            <button
              type="button"
              onClick={addEnvVar}
              className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700"
            >
              Add Variable
            </button>
          </div>

          <div className="space-y-3">
            {form.envVars.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500">
                No environment variables added yet.
              </div>
            )}

            {form.envVars.map((env, index) => (
              <div key={index} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                <input
                  value={env.key}
                  onChange={(e) => handleEnvVarChange(index, 'key', e.target.value)}
                  placeholder="KEY"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
                />

                <input
                  value={env.value}
                  onChange={(e) => handleEnvVarChange(index, 'value', e.target.value)}
                  placeholder="VALUE"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400"
                />

                <button
                  type="button"
                  onClick={() => removeEnvVar(index)}
                  className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-sky-600 px-6 py-3 font-medium text-white transition hover:bg-sky-700 disabled:opacity-60"
          >
            {loading ? 'Deploying...' : 'Deploy App'}
          </button>
        </div>
      </form>
    </div>
  )
}