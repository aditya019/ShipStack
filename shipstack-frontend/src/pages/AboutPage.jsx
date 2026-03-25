export default function AboutPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">
          About The Project
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          ShipStack — A Mini Platform as a Service
        </h1>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-600">
          ShipStack is a full-stack platform engineering project designed to simulate how a
          modern Platform as a Service works in the real world. It allows users to deploy,
          manage, observe, and troubleshoot containerized applications on Kubernetes through a
          secure web dashboard. The project combines backend engineering, frontend
          development, Kubernetes orchestration, authentication, observability, and DevOps
          workflows into one cohesive system.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">What ShipStack Achieves</h2>
          <div className="mt-5 grid gap-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-medium text-slate-800">Secure Multi-User Platform</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Users can register, log in securely using JWT authentication, and interact only
                with applications they own.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-medium text-slate-800">Kubernetes-Based App Deployment</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Applications are deployed as real Kubernetes workloads with Deployments,
                Services, Ingress resources, and per-user namespaces.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-medium text-slate-800">Live Lifecycle Management</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Users can start, stop, scale, and delete applications directly from the
                dashboard with real-time status updates.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-medium text-slate-800">Observability and Debugging</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                ShipStack integrates logs and monitoring, allowing users to inspect container
                output and application metrics for running workloads.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Core Features</h2>
          <div className="mt-5 grid gap-4 text-sm text-slate-600">
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="font-medium text-slate-800">Authentication & Authorization Flow</p>
              <p className="mt-1 leading-6">
                JWT-based login system with protected frontend routes and secure backend APIs.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="font-medium text-slate-800">Namespace Isolation Per User</p>
              <p className="mt-1 leading-6">
                Each user’s workloads are deployed into dedicated namespaces, improving
                isolation and cleanup.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="font-medium text-slate-800">Dynamic App Deployment</p>
              <p className="mt-1 leading-6">
                Users deploy apps by providing Docker image, replicas, port, and optional
                environment variables.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="font-medium text-slate-800">Runtime Status From Kubernetes</p>
              <p className="mt-1 leading-6">
                Application health and runtime state are derived from Kubernetes instead of
                relying only on database values.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="font-medium text-slate-800">Logs & Metrics Integration</p>
              <p className="mt-1 leading-6">
                Users can inspect recent logs and open Grafana dashboards for running
                applications to understand resource usage and troubleshoot issues.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="font-medium text-slate-800">Resource Safety</p>
              <p className="mt-1 leading-6">
                Default CPU and memory limits protect the platform from runaway workloads on a
                local Kubernetes cluster.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-xl font-semibold text-slate-900">Architecture Overview</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Frontend</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">React + Vite</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              A responsive dashboard for deployment, lifecycle operations, logs, and metrics.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Backend</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">Spring Boot</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Handles authentication, application state, Kubernetes orchestration, and API
              communication.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Database</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">PostgreSQL</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Stores users, applications, deployment metadata, environment variables, and
              platform state.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Infrastructure</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">Kubernetes</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Runs actual workloads and integrates with Prometheus and Grafana for
              observability.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Why This Project Is Significant</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            ShipStack is more than a CRUD application. It demonstrates real-world engineering
            concepts such as secure authentication, infrastructure automation, container
            orchestration, platform lifecycle management, observability, and cloud-native
            thinking. It reflects the kind of system design and implementation involved in
            building internal developer platforms, deployment systems, or lightweight PaaS
            products.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">About The Developer</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            Built by Aditya as a hands-on platform engineering and DevOps project to deepen
            expertise in backend development, Kubernetes, cloud-native tooling, and modern
            infrastructure workflows.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="https://github.com/aditya019"
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              GitHub
            </a>

            <a
              href="https://www.linkedin.com/in/aditya-prasad-7bb8971ab/"
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700"
            >
              LinkedIn
            </a>

            <a
              href="https://portfolio-cfdj.onrender.com/"
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Portfolio
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}