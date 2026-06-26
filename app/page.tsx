import Link from "next/link";
import { Logo } from "@/components/brand/logo";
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
    <main className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <section className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo href="/" />
          <div className="flex items-center gap-2">
            <Link
              href="/signin"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[#2454d6] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-950/10 transition hover:bg-[#1f49bd]"
            >
              Get started
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_460px] lg:px-8 lg:py-10">
        <div className="flex min-h-[calc(100vh-8rem)] flex-col justify-center">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm">
              <CheckCircle2 className="h-4 w-4" />
              Private B2B procurement network
            </div>
            <h1 className="max-w-4xl text-4xl font-semibold tracking-normal text-slate-950 sm:text-5xl">
              ProcureLink
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
              A focused marketplace where verified buyers publish demand, suppliers compete with clarity, and teams manage sourcing decisions from one operational desk.
            </p>
          </div>

          <div className="mt-8 grid max-w-4xl gap-4 sm:grid-cols-2">
            {roleCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group interactive-surface rounded-lg border border-slate-200 bg-white p-5 shadow-sm shadow-slate-300/40"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="rounded-lg bg-slate-100 p-3 text-slate-800 group-hover:bg-[#eef4ff] group-hover:text-[#173b8f]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="mt-3 h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#2454d6]" />
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-slate-950">{card.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{card.description}</p>
                </Link>
              );
            })}
          </div>
        </div>

        <aside className="flex items-center lg:min-h-[calc(100vh-8rem)]">
          <div className="w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-300/50">
            <div className="glass-hero p-5 text-white">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white/10 p-3 text-white ring-1 ring-white/15">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-300">Today&apos;s workflow</p>
                  <h2 className="text-xl font-semibold text-white">Sourcing command center</h2>
                </div>
              </div>
            </div>
            <div className="space-y-4 p-5">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#173b8f] ring-1 ring-slate-200">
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
