import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  HelpCircle,
  CheckCircle,
  AlertTriangle,
  Award,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  FileText,
  X,
  Languages,
  Check,
  BrainCircuit
} from "lucide-react";

interface OralDefenseQuizProps {
  markdown: string;
  currentLanguage: "EN" | "BN";
  onUpdate: (updatedState: any) => void;
  savedState?: any;
}

interface ParsedQuestion {
  id: number;
  type: "open" | "mcq";
  question: string;
  questionBN: string;
  options?: string[];
  correctIdx?: number;
  intentKey: string;
  intentKeyBN: string;
  rubricKeywords?: string[];
  rubricKeywordsBN?: string[];
  modelAnswer: string;
  modelAnswerBN: string;
}

const LOCAL_TRANSLATIONS = {
  header: {
    EN: "Professional Oral Defense & Interview Assessment",
    BN: "প্রফেশনাল ওরাল ডিফেন্স এবং ইন্টারভিউ মূল্যায়ন",
  },
  subtitle: {
    EN: "Challenge yourself with interactive exam scenarios. Defend your architecture and review immediate cognitive gap analysis.",
    BN: "ইন্টারেক্টিভ পরীক্ষার দৃশ্যপট দিয়ে নিজেকে চ্যালেঞ্জ করুন। আপনার আর্কিটেকচার ডিফেন্ড করুন এবং তাৎক্ষণিক গ্যাপ অ্যানালাইসিস দেখুন।",
  },
  placeholder: {
    EN: "Type your comprehensive defense framework here...",
    BN: "আপনার বিস্তারিত ডিফেন্স ফ্রেমওয়ার্ক এখানে টাইপ করুন...",
  },
  submit: {
    EN: "Submit for AI Evaluation",
    BN: "এআই মূল্যায়নের জন্য জমা দিন",
  },
  tryAgain: {
    EN: "Retry Assessment",
    BN: "পুনরায় পরীক্ষা দিন",
  },
  score: {
    EN: "Overall Defense Performance Score",
    BN: "সার্বিক ডিফেন্স পারফরম্যান্স স্কোর",
  },
  gapAnalysis: {
    EN: "Strategic Gap Analysis",
    BN: "কৌশলগত গ্যাপ অ্যানালাইসিস (Gap Analysis)",
  },
  rubric: {
    EN: "Evaluation Rubric & Intent Guide",
    BN: "মূল্যায়ন রুব্রিক ও ইনটেন্ট গাইড",
  },
  conceptsMastered: {
    EN: "Concepts Mastered",
    BN: "আয়ত্ত করা ধারণাসমূহ",
  },
  conceptsMissed: {
    EN: "Identified Knowledge Gaps",
    BN: "চিহ্নিত ঘাটতিসমূহ (Knowledge Gaps)",
  },
  mcqCorrect: {
    EN: "Correct Option!",
    BN: "সঠিক উত্তর!",
  },
  mcqIncorrect: {
    EN: "Incorrect Selection",
    BN: "ভুল উত্তর নির্বাচন",
  },
  intentTitle: {
    EN: "What the Panel Evaluates (Intent Key)",
    BN: "প্যানেল যা মূল্যায়ন করে (ইনটেন্ট কী)",
  },
  modelOutlineTitle: {
    EN: "Recommended Model Answer Outline",
    BN: "সুপারিশকৃত আদর্শ উত্তর রূপরেখা",
  },
  emptyState: {
    EN: "Write some defense answers to get evaluated.",
    BN: "মূল্যায়নের জন্য আপনার ডিফেন্স উত্তর লিখুন।",
  },
  gradingStatus: {
    EN: "Grading Complete",
    BN: "মূল্যায়ন সম্পন্ন হয়েছে",
  },
  gradingStatusDesc: {
    EN: "Our local diagnostic evaluation compared your responses with the expert system rubric.",
    BN: "আমাদের লোকাল ডায়াগনস্টিক মূল্যায়নে আপনার উত্তরগুলিকে বিশেষজ্ঞ সিস্টেম রুব্রিকের সাথে তুলনা করা হয়েছে।",
  },
  criteriaLevel: {
    EN: "Competency Level:",
    BN: "দক্ষতার স্তর:",
  },
  expert: {
    EN: "System Architect / Expert",
    BN: "সিস্টেম আর্কিটেক্ট / বিশেষজ্ঞ",
  },
  proficient: {
    EN: "Proficient Practitioner",
    BN: "দক্ষ অনুশীলনকারী",
  },
  novice: {
    EN: "Developing / Novice",
    BN: "বিকাশমান / নবীন",
  },
  originalDocument: {
    EN: "View Static Blueprint Documents",
    BN: "স্থির ব্লুপ্রিন্ট ডকুমেন্ট দেখুন",
  },
  interactiveTest: {
    EN: "Active Interactive Testing",
    BN: "সক্রিয় ইন্টারেক্টিভ টেস্টিং",
  }
};

export default function OralDefenseQuiz({
  markdown,
  currentLanguage,
  onUpdate,
  savedState,
}: OralDefenseQuizProps) {
  const [userResponses, setUserResponses] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Record<number, boolean>>({});
  const [activeViewMode, setActiveViewMode] = useState<"interactive" | "static">("interactive");

  // Get domain questions context-awarely
  const getContextQuestions = (md: string): ParsedQuestion[] => {
    const text = md.toLowerCase();
    
    // Check if system/Go/Raft
    if (text.includes("raft") || text.includes("distributed") || text.includes("consensus") || text.includes("concurrency") || text.includes("go ")) {
      return [
        {
          id: 1,
          type: "open",
          question: "How does the Raft protocol guarantee state safety and avoid split-brain leader elections during a network partition?",
          questionBN: "কীভাবে রাফট (Raft) প্রোটোকল নেটওয়ার্ক পার্টিশনের সময় স্টেট সেফটি গ্যারান্টি দেয় এবং স্প্লিট-ব্রেইন লিডার ইলেকশন এড়ায়?",
          intentKey: "Evaluates understanding of randomized timers, candidate state transitions, term increments, and quorum-based validation.",
          intentKeyBN: "র্যান্ডমাইজড টাইমার, ক্যান্ডিডেট স্টেট ট্রানজিশন, টার্ম ইনক্রিমেন্ট এবং কোরাম-ভিত্তিক যাচাইকরণের জ্ঞান মূল্যায়ন করে।",
          rubricKeywords: ["quorum", "partition", "leader election", "term", "majority", "candidate", "state safety", "split-brain"],
          rubricKeywordsBN: ["কোরাম", "পার্টিশন", "লিডার ইলেকশন", "টার্ম", "সংখ্যাগরিষ্ঠ", "ক্যান্ডিডেট", "স্টেট সেফটি", "স্প্লিট-ব্রেইন"],
          modelAnswer: "Raft maintains safety by requiring a candidate to receive votes from a majority (quorum) of the cluster to become leader. If a network partition occurs, only the partition containing the majority of nodes can elect a leader, as it is impossible for the minority partition to gather a quorum. When the partition heals, nodes in the lower-term leader partition step down upon receiving higher term logs, and their logs are overwritten with synchronized logs from the authoritative leader.",
          modelAnswerBN: "রাফট ক্লাস্টারের অধিকাংশ (কোরাম) নোডের ভোট প্রাপ্তির মাধ্যমে লিডার নির্বাচন করে নিরাপত্তা বজায় রাখে। যদি নেটওয়ার্ক পার্টিশন ঘটে, তবে শুধুমাত্র নোডের সংখ্যাগরিষ্ঠ অংশ ধারণকারী পার্টিশনই একজন লিডার নির্বাচিত করতে পারে, কারণ সংখ্যালঘু অংশের পক্ষে কোরাম অর্জন অসম্ভব। পার্টিশন দূর হলে, কম টার্মের লিডাররা বেশি টার্মের লগ পাওয়ার পর পদত্যাগ করে এবং অথরিটেটিভ লিডারের লগের সাথে তাদের লগ সিনক্রোনাইজ করে ওভাররাইট করা হয়।"
        },
        {
          id: 2,
          type: "mcq",
          question: "In a Go concurrency architecture, which primitive should be used to multiplex operations on multiple channels without blocking indefinitely?",
          questionBN: "গো কনকারেন্সি আর্কিটেকচারে, কোনো নির্দিষ্ট চ্যানেল অনির্দিষ্টকালের জন্য ব্লক না করে একাধিক চ্যানেলের অপারেশন মাল্টিপ্লেক্স করার জন্য কোন প্রিমিটিভটি ব্যবহার করা উচিত?",
          options: [
            "A. sync.WaitGroup (সিঙ্ক.ওয়েটগ্রুপ)",
            "B. select block (সিলেক্ট ব্লক)",
            "C. sync.Mutex (সিঙ্ক.মিউটেক্স)",
            "D. atomic.Value (এটমিক.ভ্যালু)"
          ],
          correctIdx: 1, // B
          intentKey: "Tests knowledge of non-blocking multiplexing primitives in Go channels.",
          intentKeyBN: "গো চ্যানেলে নন-ব্লকিং মাল্টিপ্লেক্সিং প্রিমিটিভের জ্ঞান পরীক্ষা করে।",
          modelAnswer: "The 'select' statement lets a goroutine wait on multiple communication operations. It blocks until one of its cases can run, making it the perfect tool for multiplexing channels.",
          modelAnswerBN: "'select' স্টেটমেন্টটি একটি গোরুটিনকে একাধিক কমিউনিকেশন অপারেশনের জন্য অপেক্ষা করতে দেয়। এটি এর যেকোনো একটি কেস রান না হওয়া পর্যন্ত ব্লক থাকে, যা চ্যানেল মাল্টিপ্লেক্স করার জন্য উপযুক্ত।"
        },
        {
          id: 3,
          type: "open",
          question: "Explain the visual layout and performance impact of implementing a double-buffered channel pipeline vs a single synchronized worker pool.",
          questionBN: "একটি ডাবল-বাফার্ড চ্যানেল পাইপলাইন বনাম একটি একক সিঙ্ক্রোনাইজড ওয়ার্কার পুল ব্যবহারের ভিজ্যুয়াল লেআউট এবং কর্মক্ষমতার প্রভাব ব্যাখ্যা করুন।",
          intentKey: "Evaluates performance trade-offs in channel buffering, memory usage, throughput, context switching latency, and thread contention.",
          intentKeyBN: "চ্যানেল বাফারিং, মেমরি ব্যবহার, থ্রুপুট, কনটেক্সট সুইচিং লেটেন্সি এবং থ্রেড কনটেনশনের ট্রেড-অফ মূল্যায়ন করে।",
          rubricKeywords: ["throughput", "contention", "buffer", "latency", "pipeline", "memory utilization", "concurrency"],
          rubricKeywordsBN: ["থ্রুপুট", "কনটেনশন", "বাফার", "লেটেন্সি", "পাইপলাইন", "মেমরি ব্যবহার", "কনকারেন্সি"],
          modelAnswer: "Double-buffered pipelines increase throughput by allowing the producer and consumer to work asynchronously. However, it increases memory utilization and can introduce tiny latency spikes due to queue filling. Synchronized worker pools provide lower latency for single items and zero queuing delay, but increase thread contention under heavy loads.",
          modelAnswerBN: "ডাবল-বাফার্ড পাইপলাইনগুলি প্রডিউসার এবং কনজিউমারকে অ্যাসিনক্রোনাসভাবে কাজ করার অনুমতি দিয়ে থ্রুপুট বৃদ্ধি করে। তবে এটি মেমরির ব্যবহার বাড়ায় এবং কিউ পূর্ণ হওয়ার কারণে সামান্য লেটেন্সি স্পাইক তৈরি করতে পারে। সিঙ্ক্রোনাইজড ওয়ার্কার পুলগুলি একক আইটেমের জন্য কম লেটেন্সি এবং শূন্য কিউয়িং বিলম্ব প্রদান করে, তবে ভারী লোডের অধীনে থ্রেড কনটেনশন বৃদ্ধি করে।"
        }
      ];
    }
    
    // Check if medical/pathology/oncology
    if (text.includes("medical") || text.includes("pathology") || text.includes("oncology") || text.includes("pediatric") || text.includes("biology") || text.includes("biomarker")) {
      return [
        {
          id: 1,
          type: "open",
          question: "Describe the primary histopathological features of high-risk neuroblastoma cells under hematoxylin and eosin (H&E) staining.",
          questionBN: "হেমাটোক্সিলিন এবং ইওসিন (H&E) স্টেনিংয়ের অধীনে হাই-রিস্ক নিউরোব্লাস্টোমা কোষগুলির প্রাথমিক হিস্টোপ্যাথলজিকাল বৈশিষ্ট্যগুলি বর্ণনা করুন।",
          intentKey: "Assesses cellular recognition skills: Homer-Wright rosettes, small round blue cells, hyperchromatic nuclei, high mitosis-karyorrhexis index (MKI).",
          intentKeyBN: "কোষীয় স্বীকৃতি দক্ষতা মূল্যায়ন করে: হোমার-রাইট রোসেট, ছোট গোল নীল কোষ, হাইপারক্রোম্যাটিক নিউক্লিয়াস, উচ্চ মাইটোসিস-ক্যারিয়োরেক্সিস ইনডেক্স (MKI)।",
          rubricKeywords: ["rosette", "round blue cells", "hyperchromatic", "mitosis", "nuclei", "H&E", "karyorrhexis"],
          rubricKeywordsBN: ["রোসেট", "গোল নীল কোষ", "হাইপারক্রোম্যাটিক", "মাইটোসিস", "নিউক্লিয়াস", "H&E", "ক্যারিয়োরেক্সিস"],
          modelAnswer: "High-risk neuroblastoma classically presents with sheets of small, round, blue cells with scant cytoplasm, dense hyperchromatic nuclei, and high mitosis-karyorrhexis index (MKI). Homer-Wright pseudorosettes (tumor cells arranged concentrically around central eosinophilic neuropil core) are highly characteristic diagnostic markers.",
          modelAnswerBN: "হাই-রিস্ক নিউরোব্লাস্টোমা সাধারণত সামান্য সাইটোপ্লাজম, ঘন হাইপারক্রোম্যাটিক নিউক্লিয়াস এবং উচ্চ মাইটোসিস-ক্যারিয়োরেক্সিস ইনডেক্স (MKI) সহ ছোট, গোলাকার, নীল কোষের শীট হিসাবে উপস্থিত হয়। হোমার-রাইট সিউডোরোসেটগুলি (টিউমার কোষগুলি কেন্দ্রীয় ইওসিনোফিলিক নিউরোপিল কোরের চারপাশে কনসেন্ট্রিকভাবে সাজানো থাকে) অত্যন্ত বৈশিষ্ট্যপূর্ণ ডায়াগনস্টিক মার্কার।"
        },
        {
          id: 2,
          type: "mcq",
          question: "Which genetic biomarker is most strongly associated with genomic amplification and a highly aggressive clinical prognosis in neuroblastoma?",
          questionBN: "কোন জেনেটিক বায়োমার্কারটি নিউরোব্লাস্টোমাতে জিনোমিক অ্যামপ্লিফিকেশন এবং অত্যন্ত আক্রমণাত্মক ক্লিনিকাল পূর্বাভাসের সাথে সবচেয়ে শক্তিশালীভাবে জড়িত?",
          options: [
            "A. BRCA1 gene",
            "B. MYCN oncogene (এমওয়াইসিএন অনকোজিন)",
            "C. HER2 receptor",
            "D. EGFR marker"
          ],
          correctIdx: 1, // B
          intentKey: "Tests knowledge of critical oncogenes in pediatric pathology.",
          intentKeyBN: "পেডিয়াট্রিক প্যাথলজিতে গুরুত্বপূর্ণ অনকোজিনের জ্ঞান পরীক্ষা করে।",
          modelAnswer: "MYCN gene amplification is detected in about 20-25% of neuroblastoma cases and is the most powerful molecular biomarker predicting high-risk, rapid progression, and poor outcome.",
          modelAnswerBN: "নিউরোব্লাস্টোমা আক্রান্তদের প্রায় ২০-২৫% ক্ষেত্রে MYCN জিন অ্যামপ্লিফিকেশন পাওয়া যায় এবং এটি উচ্চ ঝুঁকির দ্রুত অগ্রগতি এবং খারাপ ফলাফলের অন্যতম শক্তিশালী আণবিক বায়োমার্কার।"
        },
        {
          id: 3,
          type: "open",
          question: "Compare the staging criteria of the International Neuroblastoma Staging System (INSS) vs the International Neuroblastoma Risk Group Staging System (INRGSS).",
          questionBN: "ইন্টারন্যাশনাল নিউরোব্লাস্টোমা স্টেজিং সিস্টেম (INSS) বনাম ইন্টারন্যাশনাল নিউরোব্লাস্টোমা রিস্ক গ্রুপ স্টেজিং সিস্টেম (INRGSS)-এর স্টেজিং মানদণ্ড তুলনা করুন।",
          intentKey: "Evaluates clinical comparison skills regarding post-surgical vs pre-operative staging based on image-defined risk factors (IDRFs).",
          intentKeyBN: "ইমেজ-ডিফাইন্ড রিস্ক ফ্যাক্টরস (IDRFs) এর উপর ভিত্তি করে পোস্ট-সার্জিক্যাল বনাম প্রি-অপারেটিভ স্টেজিংয়ের ক্লিনিকাল তুলনা মূল্যায়ন করে।",
          rubricKeywords: ["INSS", "INRGSS", "IDRF", "surgical resection", "pre-operative", "metastasis"],
          rubricKeywordsBN: ["INSS", "INRGSS", "IDRF", "সার্জিক্যাল রিসেকশন", "প্রি-অপারেটিভ", "মেটাস্ট্যাসিস"],
          modelAnswer: "INSS is a post-surgical staging system relying on the extent of surgical resection. In contrast, INRGSS is a pre-operative staging system based entirely on preoperative imaging and the presence/absence of Image-Defined Risk Factors (IDRFs), ensuring staging consistency across multi-center trials before surgical intervention.",
          modelAnswerBN: "INSS হলো একটি পোস্ট-সার্জিক্যাল স্টেজিং সিস্টেম যা সার্জিক্যাল রিসেকশনের সীমার উপর নির্ভর করে। অপরদিকে, INRGSS হলো একটি প্রি-অপারেটিভ স্টেজিং সিস্টেম যা সম্পূর্ণভাবে প্রি-অপারেটিভ ইমেজিং এবং ইমেজ-ডিফাইন্ড রিস্ক ফ্যাক্টরস (IDRFs) এর উপস্থিতি/অনুপস্থিতির ওপর ভিত্তি করে কাজ করে।"
        }
      ];
    }
    
    // Check if trading/finance
    if (text.includes("trading") || text.includes("finance") || text.includes("stock") || text.includes("market") || text.includes("algorithmic") || text.includes("backtest")) {
      return [
        {
          id: 1,
          type: "open",
          question: "What are the core latency and thread-safety considerations when designing a backtesting engine with direct memory-mapped market data feeds?",
          questionBN: "ডাইরেক্ট মেমরি-ম্যাপড মার্কেট ডেটা ফিড সহ একটি ব্যাকটেস্টিং ইঞ্জিন ডিজাইন করার সময় মূল লেটেন্সি এবং থ্রেড-সেফটি বিবেচনাগুলি কী কী?",
          intentKey: "Assesses architectural understanding of lock-free queues, cache alignment, mmap memory mapping, and race condition prevention.",
          intentKeyBN: "লক-ফ্রি কিউ, ক্যাশ অ্যালাইনমেন্ট, mmap মেমরি ম্যাপিং এবং রেস কন্ডিশন প্রতিরোধের জ্ঞান মূল্যায়ন করে।",
          rubricKeywords: ["mmap", "cache", "thread-safety", "contention", "lock-free", "race condition", "latency", "memory mapping"],
          rubricKeywordsBN: ["mmap", "ক্যাশ", "থ্রেড-সেফটি", "কনটেনশন", "লক-ফ্রি", "রেস কন্ডিশন", "লেটেন্সি", "মেমরি ম্যাপিং"],
          modelAnswer: "Direct memory mapping (mmap) allows zero-copy reading of large datasets but requires page alignment and careful concurrency boundaries. To ensure low latency and thread-safety under multi-threaded simulation, you must use lock-free ring buffers or read-copy-update (RCU) states, avoid shared mutable lock contention, and keep memory access cache-aligned to prevent false sharing.",
          modelAnswerBN: "ডাইরেক্ট মেমরি ম্যাপিং (mmap) বড় ডেটাসেটের জিরো-কপি রিডিংয়ের অনুমতি দেয় কিন্তু পেজ অ্যালাইনমেন্ট এবং সতর্ক কনকারেন্সি সীমানা প্রয়োজন। মাল্টি-থ্রেডেড সিমুলেশনে কম লেটেন্সি এবং থ্রেড-সেফটি নিশ্চিত করতে লক-ফ্রি রিং বাফার বা রিড-কপি-আপডেট (RCU) স্টেট ব্যবহার করতে হবে, শেয়ার্ড মিউটেবল লক কনটেনশন এড়াতে হবে এবং মেমরি অ্যাক্সেস ক্যাশ-অ্যালাইন রাখতে হবে।"
        },
        {
          id: 2,
          type: "mcq",
          question: "Which metric is strictly used to evaluate the tail-risk of an algorithmic trading strategy by measuring the maximum peak-to-trough decline in portfolio value?",
          questionBN: "পোর্টফোলিওর সর্বোচ্চ পতন পরিমাপের মাধ্যমে কোন মেট্রিকটি অ্যালগরিদমিক ট্রেডিং কৌশলের টেইল-রিস্ক মূল্যায়ন করতে ব্যবহৃত হয়?",
          options: [
            "A. Sharpe Ratio (শার্প রেশিও)",
            "B. Maximum Drawdown (ম্যাক্সিমাম ড্রডাউন)",
            "C. Sortino Ratio (সরটিনো রেশিও)",
            "D. Beta Coefficient (বিটা কোফিসিয়েন্ট)"
          ],
          correctIdx: 1, // B
          intentKey: "Tests knowledge of portfolio risk metrics.",
          intentKeyBN: "পোর্টফোলিও রিস্ক মেট্রিক্সের জ্ঞান পরীক্ষা করে।",
          modelAnswer: "Maximum Drawdown (MDD) is the maximum observed loss from a peak to a trough of a portfolio, before a new peak is attained. It is a critical indicator of downside/tail-risk.",
          modelAnswerBN: "ম্যাক্সিমাম ড্রডাউন (MDD) হলো পোর্টফোলিওতে সর্বোচ্চ অবস্থান থেকে সর্বনিম্ন অবস্থানে নেমে যাওয়ার পরিমাপ। এটি পোর্টফোলিওর টেইল-রিস্ক বা ডাউনসাইড রিস্কের অত্যন্ত গুরুত্বপূর্ণ ইন্ডিকেটর।"
        },
        {
          id: 3,
          type: "open",
          question: "How does order book queue position affect fill probability in high-frequency trading market microstructure models?",
          questionBN: "উচ্চ-ফ্রিকোয়েন্সি ট্রেডিং মার্কেট মাইক্রোস্ট্রাকচার মডেলে কীভাবে অর্ডার বুক কিউ পজিশন ফিল প্রবাবিলিটিকে প্রভাবিত করে?",
          intentKey: "Evaluates knowledge of FIFO queues, fill probability models, execution latency, and passive limit order fills.",
          intentKeyBN: "FIFO কিউ, ফিল প্রবাবিলিটি মডেল, এক্সিকিউশন লেটেন্সি এবং প্যাসিভ লিমিট অর্ডার ফিলের জ্ঞান মূল্যায়ন করে।",
          rubricKeywords: ["queue", "fill probability", "limit order", "FIFO", "liquidity", "microstructure", "slippage"],
          rubricKeywordsBN: ["কিউ", "ফিল প্রবাবিলিটি", "লিমিট অর্ডার", "FIFO", "লিকুইডিটি", "মাইক্রোস্ট্রাকচার", "স্লিপেজ"],
          modelAnswer: "Under FIFO (First-In, First-Out) exchange matching engines, limit orders are queued sequentially. Fill probability depends heavily on queue position: orders further back require larger adverse price sweeps to fill, increasing adverse selection risk, whereas orders near the front benefit from prompt fill execution.",
          modelAnswerBN: "FIFO (ফার্স্ট-ইন, ফার্স্ট-আউট) এক্সচেঞ্জ ম্যাচিং ইঞ্জিনের অধীনে লিমিট অর্ডারগুলি সিকোয়েন্সিয়ালি সাজানো থাকে। ফিল প্রবাবিলিটি মূলত কিউ বা লাইনের অবস্থানের ওপর নির্ভর করে। পেছনের দিকে থাকা অর্ডার ফিল হতে অনেক বেশি সুইপিং প্রয়োজন হয় যা ঝুঁকি বাড়ায়, পক্ষান্তরে সামনের দিকের অর্ডার দ্রুত ফিল হয়ে যায়।"
        }
      ];
    }
    
    // General fallback
    return [
      {
        id: 1,
        type: "open",
        question: "Describe how you would apply the Feynman Technique to simplify and defend a complex technical system to an academic panel.",
        questionBN: "একটি জটিল প্রযুক্তিগত সিস্টেমকে একটি একাডেমিক প্যানেলের কাছে সহজভাবে উপস্থাপন এবং ডিফেন্ড করার জন্য আপনি কীভাবে ফাইনম্যান কৌশল (Feynman Technique) প্রয়োগ করবেন?",
        intentKey: "Evaluates educational defense strategies: teaching analogies, target audience simplification, gap identification, and mastery loops.",
        intentKeyBN: "শিক্ষাগত ডিফেন্স কৌশল মূল্যায়ন করে: রূপক শিক্ষা, টার্গেট অডিয়েন্স সরলীকরণ, জ্ঞান ঘাটতি চিহ্নিতকরণ এবং মাস্টারি লুপ।",
        rubricKeywords: ["analogy", "simplify", "gaps", "teach", "Feynman", "plain English", "comprehend"],
        rubricKeywordsBN: ["রূপক", "সরলীকরণ", "ঘাটতি", "শিক্ষা", "ফাইনম্যান", "সহজ ভাষা", "বোঝা"],
        modelAnswer: "To apply the Feynman Technique, you must first explain the concept in plain, jargon-free language as if teaching a child. Use simple analogies. Second, identify gaps in your own understanding during the explanation. Third, review the reference materials to patch those gaps. Finally, refine and simplify the explanation to its pure logical core, ready for the defense panel.",
        modelAnswerBN: "ফাইনম্যান কৌশল প্রয়োগ করতে, আপনাকে প্রথমে কোনো জটিল বিষয়কে সহজ, সাধারণ ভাষায় ব্যাখ্যা করতে হবে যেন কোনো শিশুকে শেখাচ্ছেন। রূপক ব্যবহার করুন। দ্বিতীয়ত, ব্যাখ্যার সময় নিজের বোঝার মধ্যে থাকা শূন্যতাগুলি চিহ্নিত করুন। তৃতীয়ত, রেফারেন্স উপাদানগুলি পর্যালোচনা করে সেই শূন্যতাগুলি দূর করুন। অবশেষে, ব্যাখ্যাটিকে তার বিশুদ্ধ লজিক্যাল কোরে রূপান্তর করুন যা ডিফেন্স প্যানেলের উপযোগী।"
      },
      {
        id: 2,
        type: "mcq",
        question: "According to Bloom's Taxonomy, which level of cognitive learning is associated with compiling separate components into a new structural plan?",
        questionBN: "ব্লুমের ট্যাক্সোনমি (Bloom's Taxonomy) অনুসারে, পৃথক উপাদানগুলিকে একটি নতুন কাঠামোগত পরিকল্পনায় সংকলন করা জ্ঞানীয় শিক্ষার কোন স্তরের সাথে যুক্ত?",
        options: [
          "A. Remember (স্মরণ করা)",
          "B. Analyze (বিশ্লেষণ করা)",
          "C. Create / Synthesis (তৈরি বা সংশ্লেষণ করা)",
          "D. Understand (অনুধাবন করা)"
        ],
        correctIdx: 2, // C
        intentKey: "Tests knowledge of Bloom's Taxonomy cognitive dimensions.",
        intentKeyBN: "ব্লুমের ট্যাক্সোনমির কগনিটিভ ডাইমেনশনের জ্ঞান পরীক্ষা করে।",
        modelAnswer: "The 'Create' level involves assembling elements together to form a functional whole or reorganizing elements into a new pattern or structure.",
        modelAnswerBN: "'Create' স্তরটিতে কোনো নতুন কাঠামোগত প্যাটার্ন বা স্ট্রাকচার তৈরির জন্য উপাদানগুলিকে একত্রিত করে একটি সম্পূর্ণ কার্যকরী রূপ দেওয়া অন্তর্ভুক্ত থাকে।"
      },
      {
        id: 3,
        type: "open",
        question: "Explain the role of active recall diagnostics in countering the 'illusion of competence' during rigorous study.",
        questionBN: "কঠোর পড়াশোনার সময় 'ভ্রম বা ইল্যুশন অফ কম্পিটেন্স' কাটিয়ে ওঠার ক্ষেত্রে একটিভ রিকল (Active Recall) ডায়াগনস্টিকের ভূমিকা ব্যাখ্যা করুন।",
        intentKey: "Evaluates comprehension of retrieval practice, brain consolidation, forgetting curves, and passive re-reading errors.",
        intentKeyBN: "রিট্রিভাল প্র্যাকটিস, ব্রেইন কনসোলিডেশন, ফরগেটিং কার্ভ এবং প্যাসিভ রি-রিডিং ভুলের ধারণা মূল্যায়ন করে।",
        rubricKeywords: ["retrieval", "recall", "illusion", "passive", "re-reading", "active testing", "memory"],
        rubricKeywordsBN: ["রিট্রিভাল", "রিকল", "ভ্রম", "প্যাসিভ", "রি-রিডিং", "একটিভ টেস্টিং", "স্মৃতি"],
        modelAnswer: "Passive re-reading of notes creates a familiarity loop that makes students believe they understand the content (the illusion of competence). Active recall forces the brain to retrieve information from memory, creating neural pathways and diagnosing true gaps in comprehension before high-stakes testing.",
        modelAnswerBN: "নোট বা বই রি-রিডিং করলে একটি প্যাসিভ বা অলস পরিচিতির বৃত্ত তৈরি হয় যার ফলে শিক্ষার্থীরা মনে করে তারা সব বোঝে (ভ্রম বা ইল্যুশন অফ কম্পিটেন্স)। একটিভ রিকল আমাদের মস্তিষ্ককে স্মৃতি থেকে তথ্য উদ্ধারে বাধ্য করে, যা কগনিটিভ লেভেলে আসল ঘাটতি সনাক্ত করতে সাহায্য করে।"
      }
    ];
  };

  const questions = getContextQuestions(markdown);

  // Restore saved state if exists on mount
  useEffect(() => {
    if (savedState) {
      if (savedState.responses) setUserResponses(savedState.responses);
      if (savedState.submitted !== undefined) setSubmitted(savedState.submitted);
    }
  }, [savedState]);

  // Handle saving MCQ or Text selection
  const handleAnswerChange = (qId: number, value: string) => {
    if (submitted) return;
    const updated = {
      ...userResponses,
      [qId]: value,
    };
    setUserResponses(updated);

    // Save synchronously to parent state
    onUpdate({
      responses: updated,
      submitted,
    });
  };

  // Perform evaluation logic
  const handleOnSubmit = () => {
    setSubmitted(true);
    
    // Auto-expand all solution outlines to uncollapse them after submission
    const expanded: Record<number, boolean> = {};
    questions.forEach((q) => {
      expanded[q.id] = true;
    });
    setExpandedSolutions(expanded);

    onUpdate({
      responses: userResponses,
      submitted: true,
    });
  };

  const handleReset = () => {
    if (confirm("Reset current oral defense test answers?")) {
      setUserResponses({});
      setSubmitted(false);
      setExpandedSolutions({});
      onUpdate({
        responses: {},
        submitted: false,
      });
    }
  };

  // Calculate scores and analyze missing keywords
  const evaluateResponses = () => {
    let totalScore = 0;
    const evaluationResults: Record<
      number,
      {
        score: number;
        mastered: string[];
        missed: string[];
      }
    > = {};

    questions.forEach((q) => {
      if (q.type === "mcq") {
        const userSelection = userResponses[q.id] || "";
        const correctLetter = q.options ? q.options[q.correctIdx || 0].charAt(0) : "B";
        const isCorrect = userSelection.startsWith(correctLetter);
        const score = isCorrect ? 100 : 0;
        totalScore += score;
        evaluationResults[q.id] = {
          score,
          mastered: isCorrect ? [correctLetter] : [],
          missed: isCorrect ? [] : [correctLetter],
        };
      } else {
        const userText = (userResponses[q.id] || "").toLowerCase();
        const keywords = currentLanguage === "BN" ? q.rubricKeywordsBN || [] : q.rubricKeywords || [];
        
        if (!userText.trim()) {
          evaluationResults[q.id] = {
            score: 0,
            mastered: [],
            missed: keywords,
          };
        } else {
          const mastered = keywords.filter((kw) => userText.includes(kw.toLowerCase()));
          const missed = keywords.filter((kw) => !userText.includes(kw.toLowerCase()));
          
          // Compute score: base 45 for writing, plus proportional keyword matches
          const keywordPercentage = keywords.length > 0 ? mastered.length / keywords.length : 1;
          const score = Math.round(45 + keywordPercentage * 55);
          totalScore += score;
          
          evaluationResults[q.id] = {
            score,
            mastered,
            missed,
          };
        }
      }
    });

    const finalScore = Math.round(totalScore / questions.length);

    return {
      finalScore,
      results: evaluationResults,
    };
  };

  const { finalScore, results } = evaluateResponses();

  // Get Competency level string
  const getCompetencyLevel = (score: number) => {
    if (score >= 85) return { text: LOCAL_TRANSLATIONS.expert[currentLanguage], color: "text-emerald-600 bg-emerald-50 border-emerald-200" };
    if (score >= 60) return { text: LOCAL_TRANSLATIONS.proficient[currentLanguage], color: "text-indigo-600 bg-indigo-50 border-indigo-200" };
    return { text: LOCAL_TRANSLATIONS.novice[currentLanguage], color: "text-rose-600 bg-rose-50 border-rose-200" };
  };

  const competency = getCompetencyLevel(finalScore);

  return (
    <div className="space-y-6" id="oral_defense_testing_workspace">
      
      {/* Header Info Panel */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
              <BrainCircuit className="w-5 h-5" />
            </span>
            <h2 className="text-base font-bold font-display tracking-tight">
              {LOCAL_TRANSLATIONS.header[currentLanguage]}
            </h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {LOCAL_TRANSLATIONS.subtitle[currentLanguage]}
          </p>
        </div>

        {/* Mode Toggle Button */}
        <div className="flex bg-slate-800 p-0.5 rounded-xl border border-slate-700/60 self-stretch md:self-auto justify-center">
          <button
            onClick={() => setActiveViewMode("interactive")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeViewMode === "interactive"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{LOCAL_TRANSLATIONS.interactiveTest[currentLanguage]}</span>
          </button>
          <button
            onClick={() => setActiveViewMode("static")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeViewMode === "static"
                ? "bg-[#111827] text-slate-300 border border-slate-700/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{LOCAL_TRANSLATIONS.originalDocument[currentLanguage]}</span>
          </button>
        </div>
      </div>

      {activeViewMode === "static" ? (
        /* Read-only reference mode */
        <div className="border border-slate-200 rounded-2xl bg-white p-6 shadow-sm overflow-hidden select-text">
          <div className="prose max-w-none text-xs leading-relaxed text-slate-700 font-sans space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex gap-3 text-slate-600 mb-4">
              <FileText className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs">
                {currentLanguage === "EN" 
                  ? "Below is the compiled mock interview static transcript document formulated for your roadmap syllabus. Toggle 'Active Interactive Testing' above to take the test in a sandbox environment."
                  : "নীচে আপনার রোডম্যাপ সিলেবাসের জন্য সংকলিত মক ইন্টারভিউ স্থির ট্রান্সক্রিপ্ট ডকুমেন্ট রয়েছে। একটি স্যান্ডবক্স পরিবেশে পরীক্ষা দিতে উপরে 'Active Interactive Testing' টগল করুন।"}
              </p>
            </div>
            <pre className="whitespace-pre-wrap bg-[#0f172a] text-slate-100 p-5 rounded-xl font-mono text-[11px] leading-relaxed max-h-[500px] overflow-y-auto">
              {markdown}
            </pre>
          </div>
        </div>
      ) : (
        /* Interactive testing scenario environment */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT COLUMN: Question List & Answers (Span 7) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {questions.map((q, idx) => {
              const selectedValue = userResponses[q.id] || "";
              const questionText = currentLanguage === "BN" ? q.questionBN : q.question;
              const isMCQ = q.type === "mcq";
              const isSolutionExpanded = expandedSolutions[q.id];

              return (
                <div
                  key={q.id}
                  className={`border rounded-2xl bg-white shadow-sm overflow-hidden transition-all duration-300 ${
                    submitted
                      ? "border-slate-200"
                      : "border-slate-200 hover:border-indigo-200 hover:shadow-md"
                  }`}
                >
                  {/* Card Header Question */}
                  <div className="p-5 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xs font-mono font-bold text-indigo-600 flex-shrink-0">
                        {idx + 1}
                      </span>
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase tracking-wider font-bold font-mono text-indigo-500">
                          {isMCQ ? "Multiple Choice Question" : "Open-Ended Defense Scenario"}
                        </span>
                        <h3 className="text-xs font-bold text-slate-900 leading-relaxed font-display">
                          {questionText}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Card Body Interactive Field */}
                  <div className="p-5 space-y-4">
                    {isMCQ && q.options ? (
                      /* MCQ Selection Panel */
                      <div className="grid grid-cols-1 gap-2.5">
                        {q.options.map((opt) => {
                          const optionLetter = opt.charAt(0);
                          const isSelected = selectedValue === opt;
                          const correctLetter = q.options ? q.options[q.correctIdx || 0].charAt(0) : "B";
                          const isOptionCorrect = optionLetter === correctLetter;

                          let optionStyle = "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
                          if (isSelected && !submitted) {
                            optionStyle = "border-indigo-500 bg-indigo-50/30 text-indigo-950 font-medium";
                          } else if (submitted) {
                            if (isOptionCorrect) {
                              optionStyle = "border-emerald-200 bg-emerald-50/50 text-emerald-950 font-medium";
                            } else if (isSelected && !isOptionCorrect) {
                              optionStyle = "border-rose-200 bg-rose-50/50 text-rose-950 font-medium";
                            } else {
                              optionStyle = "border-slate-100 bg-slate-50/30 text-slate-400";
                            }
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleAnswerChange(q.id, opt)}
                              disabled={submitted}
                              className={`w-full p-3.5 border rounded-xl text-left text-xs transition-all flex items-center justify-between gap-3 ${optionStyle} ${
                                !submitted ? "cursor-pointer" : "cursor-default"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-5 h-5 rounded-full border text-[10px] font-bold font-mono flex items-center justify-center shrink-0 ${
                                    isSelected && !submitted
                                      ? "border-indigo-600 bg-indigo-600 text-white"
                                      : submitted && isOptionCorrect
                                      ? "border-emerald-600 bg-emerald-600 text-white"
                                      : submitted && isSelected
                                      ? "border-rose-600 bg-rose-600 text-white"
                                      : "border-slate-300 bg-white text-slate-500"
                                  }`}
                                >
                                  {optionLetter}
                                </span>
                                <span className="truncate">{opt.substring(3)}</span>
                              </div>

                              {/* Status Badging */}
                              {submitted && isOptionCorrect && (
                                <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 shrink-0 font-sans">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{LOCAL_TRANSLATIONS.mcqCorrect[currentLanguage]}</span>
                                </span>
                              )}
                              {submitted && isSelected && !isOptionCorrect && (
                                <span className="text-[10px] font-semibold text-rose-600 flex items-center gap-1 shrink-0 font-sans">
                                  <X className="w-3.5 h-3.5" />
                                  <span>{LOCAL_TRANSLATIONS.mcqIncorrect[currentLanguage]}</span>
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      /* Open-Ended Rich Textarea Input */
                      <div className="space-y-2">
                        <textarea
                          rows={4}
                          value={selectedValue}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          disabled={submitted}
                          placeholder={LOCAL_TRANSLATIONS.placeholder[currentLanguage]}
                          className="w-full p-4 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white text-slate-800 placeholder-slate-400 leading-relaxed resize-none focus:border-indigo-500 disabled:bg-slate-50/50 disabled:text-slate-600"
                        />
                      </div>
                    )}

                    {/* Submit solution panel beneath response */}
                    {submitted && (
                      <div className="border-t border-slate-100 pt-4 space-y-3.5">
                        
                        {/* Accordion Toggle */}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSolutions((prev) => ({
                              ...prev,
                              [q.id]: !isSolutionExpanded,
                            }))
                          }
                          className="w-full flex items-center justify-between text-xs font-bold text-slate-600 hover:text-indigo-600 font-sans transition-colors cursor-pointer select-none"
                        >
                          <span className="flex items-center gap-1.5 uppercase tracking-wide">
                            <RotateCcw className="w-4 h-4 text-indigo-500" />
                            {LOCAL_TRANSLATIONS.rubric[currentLanguage]}
                          </span>
                          {isSolutionExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>

                        <AnimatePresence initial={false}>
                          {isSolutionExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden space-y-3 text-xs bg-indigo-50/30 border border-indigo-100/50 p-4 rounded-xl leading-relaxed"
                            >
                              <div className="space-y-1">
                                <h4 className="font-bold text-indigo-950 font-display">
                                  {LOCAL_TRANSLATIONS.intentTitle[currentLanguage]}
                                </h4>
                                <p className="text-indigo-900">
                                  {currentLanguage === "BN" ? q.intentKeyBN : q.intentKey}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <h4 className="font-bold text-indigo-950 font-display">
                                  {LOCAL_TRANSLATIONS.modelOutlineTitle[currentLanguage]}
                                </h4>
                                <p className="text-slate-600 font-sans">
                                  {currentLanguage === "BN" ? q.modelAnswerBN : q.modelAnswer}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Bottom Actions Row */}
            <div className="flex items-center gap-3">
              {!submitted ? (
                <button
                  type="button"
                  onClick={handleOnSubmit}
                  disabled={Object.keys(userResponses).length === 0}
                  className="w-full py-3 bg-slate-900 hover:bg-indigo-600 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer font-sans"
                >
                  <CheckCircle className="w-4.5 h-4.5" />
                  <span>{LOCAL_TRANSLATIONS.submit[currentLanguage]}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer font-sans"
                >
                  <RotateCcw className="w-4.5 h-4.5" />
                  <span>{LOCAL_TRANSLATIONS.tryAgain[currentLanguage]}</span>
                </button>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Real-Time Results & Gap Analysis Panel (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            
            {/* Real-time Submissions Overview Card */}
            <div className="border border-slate-200 bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-5 sticky top-6">
              
              <div className="space-y-1 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide font-display">
                    Defense Progress Panel
                  </h3>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                  Submit your typed frameworks to activate immediate grading metrics, cognitive score analysis, and syllabus alignment diagnostics.
                </p>
              </div>

              {submitted ? (
                /* Scoring, Grading and Gap Analysis display */
                <div className="space-y-6">
                  
                  {/* Evaluation Score Ring */}
                  <div className="flex flex-col items-center text-center p-4 bg-slate-50 border border-slate-100 rounded-xl">
                    <span className="text-[10px] uppercase font-bold font-mono text-slate-400 tracking-wider">
                      {LOCAL_TRANSLATIONS.score[currentLanguage]}
                    </span>
                    
                    <div className="relative flex items-center justify-center w-28 h-28 my-3.5 select-none">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r="44"
                          className="stroke-slate-100 fill-none"
                          strokeWidth="8"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="44"
                          className="stroke-indigo-600 fill-none transition-all duration-1000 ease-out"
                          strokeWidth="8"
                          strokeDasharray={`${2 * Math.PI * 44}`}
                          strokeDashoffset={`${2 * Math.PI * 44 * (1 - finalScore / 100)}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-xl font-bold text-slate-900 font-mono">{finalScore}</span>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">/ 100</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider inline-block ${competency.color}`}>
                        {competency.text}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
                        {LOCAL_TRANSLATIONS.gradingStatusDesc[currentLanguage]}
                      </p>
                    </div>
                  </div>

                  {/* Strategic Gap Analysis (Keywords misses / hit matches) */}
                  <div className="space-y-3.5">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide font-display">
                      <AlertTriangle className="w-4 h-4 text-indigo-500" />
                      {LOCAL_TRANSLATIONS.gapAnalysis[currentLanguage]}
                    </h4>

                    {questions.map((q, idx) => {
                      const evalRes = results[q.id];
                      if (!evalRes) return null;
                      const qText = currentLanguage === "BN" ? q.questionBN : q.question;

                      return (
                        <div key={q.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <div className="flex items-center justify-between gap-2 border-b border-slate-200/50 pb-1.5">
                            <span className="text-[10px] font-bold text-slate-600 font-mono">
                              Question {idx + 1}
                            </span>
                            <span className={`text-[10px] font-mono font-bold ${evalRes.score >= 85 ? "text-emerald-600" : evalRes.score >= 55 ? "text-indigo-600" : "text-rose-500"}`}>
                              {evalRes.score}%
                            </span>
                          </div>

                          {q.type === "mcq" ? (
                            <div className="flex items-center gap-1.5 text-[10px]">
                              {evalRes.score === 100 ? (
                                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Multiple-Choice Selection Aligned</span>
                                </span>
                              ) : (
                                <span className="text-rose-500 font-semibold flex items-center gap-1">
                                  <X className="w-3.5 h-3.5" />
                                  <span>Multiple-Choice Mismatch</span>
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-1.5 text-[10px]">
                              {/* Mastered Terms */}
                              {evalRes.mastered.length > 0 && (
                                <div className="space-y-1">
                                  <span className="text-emerald-700 font-bold block">
                                    {LOCAL_TRANSLATIONS.conceptsMastered[currentLanguage]} ({evalRes.mastered.length}):
                                  </span>
                                  <div className="flex flex-wrap gap-1">
                                    {evalRes.mastered.map((item) => (
                                      <span
                                        key={item}
                                        className="bg-emerald-50 text-emerald-700 border border-emerald-100 rounded px-1.5 py-0.5 font-mono text-[9px]"
                                      >
                                        {item}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Gaps / Missed Terms */}
                              {evalRes.missed.length > 0 ? (
                                <div className="space-y-1">
                                  <span className="text-rose-700 font-bold block">
                                    {LOCAL_TRANSLATIONS.conceptsMissed[currentLanguage]} ({evalRes.missed.length}):
                                  </span>
                                  <div className="flex flex-wrap gap-1">
                                    {evalRes.missed.map((item) => (
                                      <span
                                        key={item}
                                        className="bg-rose-50 text-rose-700 border border-rose-100 rounded px-1.5 py-0.5 font-mono text-[9px]"
                                      >
                                        {item}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-emerald-600 font-bold block mt-1">
                                  ✓ Excellent! All core system rubric points successfully synthesized.
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}

                  </div>

                </div>
              ) : (
                /* Empty / Waiting state */
                <div className="py-12 text-center text-slate-400 font-sans flex flex-col items-center justify-center gap-2">
                  <HelpCircle className="w-8 h-8 text-slate-300 animate-pulse" />
                  <span className="text-xs font-semibold">{LOCAL_TRANSLATIONS.emptyState[currentLanguage]}</span>
                </div>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
