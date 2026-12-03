import { copy } from "@config/survey";
import { WelcomeForm } from "@/app/welcome/WelcomeForm";

export const metadata = { title: "Welcome preview", robots: { index: false } };

export default function DevWelcome() {
  return <WelcomeForm copy={copy.welcome} preview />;
}
