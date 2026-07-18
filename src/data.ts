import { PredefinedExample } from "./types";

export const EXAMPLES: PredefinedExample[] = [
  {
    category: "Computer Science",
    title: "Distributed KV Store & Paper Draft",
    query: "Build a highly-available distributed Key-Value store with Raft consensus in Rust, and write an academic paper analyzing its read/write latency under extreme network partitions.",
  },
  {
    category: "Medicine & Biology",
    title: "USMLE Step 1 Oncology & Active Recall",
    query: "Develop a rigorous active-recall learning framework and spaced repetition schedule for USMLE Step 1 Medical Oncology, specifically mastering chemotherapy drug mechanisms of action and adverse side effects.",
  },
  {
    category: "Engineering",
    title: "Robotic Arm Control & Inverse Kinematics",
    query: "Design a mathematical simulator and calibration SOP for a 6-DoF robotic manipulator arm, utilizing inverse kinematics algorithms and validating trajectory precision under variable payloads.",
  },
  {
    category: "Economics & Finance",
    title: "Black-Scholes Volatility Smile & Risk Analysis",
    query: "Build an algorithmic asset pricing engine with Python to compute the Black-Scholes volatility smile, drafting a financial engineering thesis on tail-risk behavior during macroeconomic liquidity crises.",
  },
];
