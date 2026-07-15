import type { JourneyStage } from "../types";

export const journeyStages: JourneyStage[] = [
  { index: "01", title: "Resume analysis", description: "Structure, intent, and potential understood in moments.", metric: "98.4% signal", icon: "document", side: "left" },
  { index: "02", title: "AI screening", description: "The right questions, shaped around every candidate.", metric: "2.4x faster", icon: "spark", side: "right" },
  { index: "03", title: "MCQ assessment", description: "Adaptive evaluation that meets talent where they are.", metric: "Live scoring", icon: "check", side: "left" },
  { index: "04", title: "Coding evaluation", description: "Real-world capability, measured with clarity.", metric: "12 signals", icon: "code", side: "right" },
  { index: "05", title: "Live HR interview", description: "Human conversations, elevated by quiet intelligence.", metric: "AI assisted", icon: "voice", side: "left" },
  { index: "06", title: "Offer letter", description: "From first signal to a confident yes, without friction.", metric: "Ready to send", icon: "offer", side: "right" },
];
