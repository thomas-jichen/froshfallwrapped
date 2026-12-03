import { SurveyFlow } from "@/components/survey/SurveyFlow";

export const metadata = { title: "Survey preview", robots: { index: false } };

export default function DevSurvey() {
  return <SurveyFlow preview initialAnswers={{}} initialIndex={0} initialMatch={false} />;
}
