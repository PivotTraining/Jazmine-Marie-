import type { Metadata } from "next";
import { HealingStyleQuiz } from "./quiz-client";

export const metadata: Metadata = {
  title: "How Do You Heal? The Healing Style Quiz",
  description:
    "Take the free Healing Style Quiz from OvercomeHER. Answer 25 questions, find the healing path that sounds most like you, and get things to try and kinds of support that fit it.",
};

export default function QuizPage() {
  return <HealingStyleQuiz />;
}
