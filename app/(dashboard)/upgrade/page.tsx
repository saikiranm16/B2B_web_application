import Link from "next/link";
import { ArrowLeft, BadgeCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const plans = [
  {
    name: "Free",
    price: "INR 0",
    description: "Starter access for basic marketplace discovery.",
    features: ["Post and browse core listings", "Basic profile", "Limited analytics"],
  },
  {
    name: "Growth",
    price: "Contact sales",
    description: "Better limits and richer procurement visibility.",
    features: ["Higher requirement and bid limits", "Bid comparison tools", "Profile view insights"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "Advanced controls for high-volume teams.",
    features: ["Priority verification", "Advanced reporting", "Dedicated procurement support"],
  },
];

export default function UpgradePage() {
  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <Button asChild variant="outline">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>

        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800">
            <Sparkles className="h-4 w-4" />
            ProcureLink plans
          </div>
          <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Compare plans</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Upgrade when your team needs higher usage limits, deeper bid insights, and stronger discovery signals.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`interactive-surface rounded-lg p-5 ${
                plan.name === "Growth" ? "border-blue-200 bg-blue-50" : "bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">{plan.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{plan.description}</p>
                </div>
                {plan.name === "Growth" && (
                  <span className="rounded-full bg-[#2563EB] px-2 py-1 text-xs font-medium text-white">
                    Recommended
                  </span>
                )}
              </div>

              <p className="mt-5 text-2xl font-bold text-slate-950">{plan.price}</p>

              <div className="mt-5 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex gap-2 text-sm text-slate-700">
                    <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                className={`mt-6 w-full ${
                  plan.name === "Growth" ? "bg-[#2563EB] text-white" : ""
                }`}
                variant={plan.name === "Growth" ? "default" : "outline"}
              >
                {plan.name === "Free" ? "Current baseline" : "Request upgrade"}
              </Button>
            </Card>
          ))}
        </div>

        <Card className="rounded-lg p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Capability</th>
                  <th className="px-4 py-3 font-semibold">Free</th>
                  <th className="px-4 py-3 font-semibold">Growth</th>
                  <th className="px-4 py-3 font-semibold">Enterprise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-950">Requirement posting</td>
                  <td className="px-4 py-3 text-slate-600">Limited</td>
                  <td className="px-4 py-3 text-slate-600">Expanded</td>
                  <td className="px-4 py-3 text-slate-600">Custom</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-950">Bid comparison</td>
                  <td className="px-4 py-3 text-slate-600">Basic</td>
                  <td className="px-4 py-3 text-slate-600">Advanced</td>
                  <td className="px-4 py-3 text-slate-600">Advanced plus exports</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-950">Profile visibility</td>
                  <td className="px-4 py-3 text-slate-600">Standard</td>
                  <td className="px-4 py-3 text-slate-600">Boosted</td>
                  <td className="px-4 py-3 text-slate-600">Priority</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-950">Support</td>
                  <td className="px-4 py-3 text-slate-600">Self serve</td>
                  <td className="px-4 py-3 text-slate-600">Priority queue</td>
                  <td className="px-4 py-3 text-slate-600">Dedicated assistance</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
