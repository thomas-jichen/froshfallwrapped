import { notFound } from "next/navigation";

/** Design-preview routes. They exist only under `next dev`; production builds 404. */
export default function DevLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
