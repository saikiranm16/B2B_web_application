import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Factory,
  FileText,
  MessagesSquare,
  ShieldCheck,
} from "lucide-react";

const steps = [
  {
    title: "Create a verified profile",
    description: "Choose buyer or supplier, confirm your email, and finish your company details.",
    icon: ShieldCheck,
  },
  {
    title: "Post or discover requirements",
    description: "Buyers publish needs. Suppliers find matching demand and share bids.",
    icon: ClipboardList,
  },
  {
    title: "Compare and communicate",
    description: "Track bids, messages, catalogs, and profile activity from one dashboard.",
    icon: MessagesSquare,
  },
];

const roleCards = [
  {
    title: "For buyers",
    description: "Post requirements, compare supplier bids, and manage sourcing activity.",
    href: "/signup?role=BUYER",
    icon: Building2,
  },
  {
    title: "For suppliers",
    description: "Build your catalog, browse buyer requirements, and respond with bids.",
    href: "/signup?role=SUPPLIER",
    icon: Factory,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-sm font-bold text-white">
              P
            </span>
            <span className="text-lg font-bold">ProcureLink</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/signin"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Get started
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_440px] lg:px-8 lg:py-12">
        <div className="flex min-h-[calc(100vh-9rem)] flex-col justify-center">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
              <CheckCircle2 className="h-4 w-4" />
              Procurement marketplace dashboard
            </div>
            <h1 className="text-4xl font-bold tracking-normal text-slate-950 sm:text-5xl">
              Source, bid, and manage procurement in one simple workspace.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              ProcureLink gives buyers and suppliers a direct way to post requirements,
              list catalog items, track bids, and continue conversations after a match.
            </p>
          </div>

          <div className="mt-8 grid max-w-4xl gap-4 sm:grid-cols-2">
            {roleCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-slate-200/80"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="rounded-lg bg-slate-100 p-3 text-slate-800 group-hover:bg-blue-50 group-hover:text-blue-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="mt-3 h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600" />
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-slate-950">{card.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>
                </Link>
              );
            })}
          </div>
        </div>

        <aside className="flex items-center lg:min-h-[calc(100vh-9rem)]">
          <div className="w-full rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/80">
            <div className="border-b border-slate-200 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500">Today&apos;s workflow</p>
                  <h2 className="text-xl font-bold text-slate-950">Simple usage path</h2>
                </div>
              </div>
            </div>
            <div className="space-y-4 p-5">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex gap-4 rounded-lg bg-slate-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-blue-700 ring-1 ring-slate-200">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-slate-500" />
                        <h3 className="font-semibold text-slate-950">{step.title}</h3>
                      </div>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-slate-200 p-5">
              <Link
                href="/signin"
                className="flex h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                I already have an account
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
