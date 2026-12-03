import type { Metadata } from "next";
import { about, site } from "@config/survey";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto max-w-[560px]">
        <TopBar backHref="/" eyebrow={site.name} />
        <main className="animate-screen-in safe-bottom px-6 pt-8 pb-16">
          <h1 className="text-h1">{about.title}</h1>
          {about.sections.map((s) => (
            <section key={s.heading} className="mt-12">
              <h2 className="text-h2">{s.heading}</h2>
              <p className="mt-3 text-body text-fg-2 text-pretty">{s.body}</p>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
