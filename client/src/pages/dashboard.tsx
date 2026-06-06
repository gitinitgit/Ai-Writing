import { Link } from "react-router-dom";
import { SERVICE_LIST } from "@/lib/services";

const SERVICE_ROUTES: Record<string, string> = {
  support: "/support",
  job_application: "/applications",
  academic_application: "/academics",
  formal_letter: "/letters",
};

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14 md:px-12 lg:px-20">
      {/* Hero */}
      <div className="mb-14 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-neutral-400">
          AI-Powered Writing Platform
        </p>
        <h1 className="font-serif-display mt-4 text-4xl font-normal tracking-tight text-neutral-900 md:text-5xl lg:text-6xl">
          What would you like to write?
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-neutral-500">
          Choose a service below, or use Smart Compose to let the AI figure out
          what you need. Available in English, Hindi, and 10 other Indian
          languages.
        </p>
      </div>

      {/* ── Smart Compose Hero Card ── */}
      <Link
        to="/compose"
        className="group relative mb-8 block overflow-hidden border-2 border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 p-8 transition-all duration-300 hover:border-violet-400 hover:shadow-xl hover:shadow-violet-100/50 md:p-10"
      >
        {/* Accent gradient bar */}
        <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-violet-500 to-fuchsia-500 transition-all duration-300 group-hover:w-2" />

        <div className="pl-4 md:flex md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-4xl">✨</span>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900 md:text-2xl">
                  Smart Compose
                </h2>
                <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-violet-500">
                  Adaptive AI — Just type anything
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-neutral-500">
              Don't know which category to pick? Just describe what you need in
              plain language — the AI will detect your intent and write the
              perfect document automatically.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {[
                "Leave Application",
                "Cover Letter",
                "Support Reply",
                "Resignation",
                "Any Document",
              ].map((tag) => (
                <span
                  key={tag}
                  className="inline-block border border-violet-200 bg-violet-50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-violet-500"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-6 md:ml-8 md:mt-0">
            <div className="inline-flex items-center gap-2 border border-violet-300 bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-violet-700 transition-all duration-300 group-hover:border-violet-500 group-hover:bg-violet-600 group-hover:text-white">
              Start Writing
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* ── Divider ── */}
      <div className="mb-8 flex items-center gap-4">
        <div className="h-px flex-1 bg-neutral-200" />
        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400">
          Or choose a specific category
        </span>
        <div className="h-px flex-1 bg-neutral-200" />
      </div>

      {/* Service Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {SERVICE_LIST.map((service) => {
          const route = SERVICE_ROUTES[service.key] || "/support";
          return (
            <Link
              key={service.key}
              to={route}
              className="group relative overflow-hidden border border-neutral-200 bg-white p-8 transition-all duration-300 hover:border-neutral-400 hover:shadow-lg"
            >
              {/* Accent bar */}
              <div
                className="absolute left-0 top-0 h-full w-1 transition-all duration-300 group-hover:w-1.5"
                style={{ backgroundColor: service.color }}
              />

              <div className="pl-4">
                <span className="text-3xl">{service.icon}</span>
                <h2 className="mt-4 text-lg font-semibold tracking-tight text-neutral-900">
                  {service.label}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                  {service.description}
                </p>

                {/* Sub-type badges */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {service.subTypes.slice(0, 4).map((st) => (
                    <span
                      key={st.value}
                      className="inline-block border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-neutral-500"
                    >
                      {st.label}
                    </span>
                  ))}
                  {service.subTypes.length > 4 && (
                    <span className="inline-block px-2.5 py-1 text-[10px] font-medium text-neutral-400">
                      +{service.subTypes.length - 4} more
                    </span>
                  )}
                </div>

                {/* Arrow */}
                <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-neutral-400 transition-colors group-hover:text-neutral-900">
                  Get Started
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Language info */}
      <div className="mt-14 border-t border-neutral-200 pt-8 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">
          Supported Languages
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {[
            "English",
            "हिन्दी",
            "বাংলা",
            "తెలుగు",
            "मराठी",
            "தமிழ்",
            "ગુજરાતી",
            "ಕನ್ನಡ",
            "മലയാളം",
            "ਪੰਜਾਬੀ",
            "ଓଡ଼ିଆ",
            "اردو",
          ].map((lang) => (
            <span
              key={lang}
              className="inline-block border border-neutral-200 px-3 py-1.5 text-xs text-neutral-600"
            >
              {lang}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
