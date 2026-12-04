import { sections } from "@config/survey";
import { DistributionChart } from "@/components/admin/DistributionChart";
import { buildCharts } from "@/lib/distributions";
import { sampleDistributions } from "@/lib/sample-distributions";

export const metadata = { title: "Charts preview", robots: { index: false } };

/** Design preview of the /admin answer charts, on made-up numbers. */
export default function DevCharts() {
  const charts = buildCharts(sampleDistributions());
  return (
    <div className="min-h-dvh bg-bg">
      <main className="mx-auto max-w-[560px] px-6 pt-8 pb-16">
        <h1 className="text-h1">Answers</h1>
        <p className="mt-2 text-caption text-fg-2">Sample data. Not real answers.</p>
        {sections.map((s) => (
          <section key={s.id} className="mt-8">
            <p className="text-micro uppercase text-fg-2">{s.label}</p>
            <div className="divide-y divide-line">
              {charts
                .filter((ch) => ch.section === s.id)
                .map((ch) => (
                  <div key={ch.id} className="py-6">
                    <DistributionChart chart={ch} interactive />
                  </div>
                ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
