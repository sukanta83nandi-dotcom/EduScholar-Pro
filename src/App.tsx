import { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  BookOpen,
  CheckSquare,
  FileText,
  Award,
  History,
  Trash2,
  Plus,
  Compass,
  Briefcase,
  Layers,
  ArrowRight,
  Zap,
  Bookmark,
  ExternalLink,
  UploadCloud,
  X,
  File,
  Sun,
  Moon,
} from "lucide-react";
import { EXAMPLES } from "./data";
import { AssetType, AcademicProject, ClarificationResponse } from "./types";
import MarkdownView from "./components/MarkdownView";
import InteractiveChecklist from "./components/InteractiveChecklist";
import InteractiveQuiz from "./components/InteractiveQuiz";
import InteractiveCaseStudy from "./components/InteractiveCaseStudy";
import TemplateSandboxEditor from "./components/TemplateSandboxEditor";
import OralDefenseQuiz from "./components/OralDefenseQuiz";

const TRANSLATIONS: Record<string, Record<"EN" | "BN", string>> = {
  drag_drop_title: {
    EN: "Drag & Drop Academic Files Here",
    BN: "একাডেমিক ফাইল এখানে ড্র্যাগ ও ড্রপ করুন",
  },
  drag_drop_subtitle: {
    EN: "Supports PDF, DOCX, TXT, or Presentation Slides (Max 25MB)",
    BN: "PDF, DOCX, TXT, বা প্রেজেন্টেশন স্লাইড সমর্থিত (সর্বোচ্চ ২৫ মেগাবাইট)",
  },
  click_to_browse: {
    EN: "or click to browse your files",
    BN: "অথবা আপনার ফাইল খুঁজতে এখানে ক্লিক করুন",
  },
  uploading: {
    EN: "Uploading...",
    BN: "আপলোড হচ্ছে...",
  },
  app_title: {
    EN: "EduScholar Pro",
    BN: "এডুস্কলার প্রো (EduScholar Pro)",
  },
  app_subtitle: {
    EN: "High-Level Academic Consultant & Product Architect",
    BN: "উচ্চ-স্তরের একাডেমিক পরামর্শদাতা এবং প্রোডাক্ট আর্কিটেক্ট",
  },
  system_state: {
    EN: "System State:",
    BN: "সিস্টেম স্টেট:",
  },
  active: {
    EN: "Active",
    BN: "সক্রিয়",
  },
  local_sync: {
    EN: "Local Sync:",
    BN: "লোকাল সিঙ্ক:",
  },
  local_db: {
    EN: "Local DB",
    BN: "লোকাল ডাটাবেস",
  },
  initiate_strategy: {
    EN: "Initiate Strategy",
    BN: "নতুন স্ট্র্যাটেজি তৈরি করুন",
  },
  cancel: {
    EN: "Cancel",
    BN: "বাতিল করুন",
  },
  describe_objective: {
    EN: "Describe Academic Project or Learning Objective",
    BN: "আপনার একাডেমিক প্রজেক্ট বা শিক্ষার উদ্দেশ্য বর্ণনা করুন",
  },
  placeholder_textarea: {
    EN: "E.g., Design a distributed consensus model in Go, Study pediatric pathology flashcards, or Prepare an algorithmic trading roadmap...",
    BN: "যেমন: গো ল্যাঙ্গুয়েজে ডিস্ট্রিবিউটেড কনসেনসাস ডিজাইন করা, পেডিয়াট্রিক প্যাথলজি ফ্লাশকার্ড রিভিশন, ইত্যাদি...",
  },
  verifying_domain: {
    EN: "Verifying Domain Alignment...",
    BN: "ডোমেইন যাচাই করা হচ্ছে...",
  },
  analyze_initiate: {
    EN: "Analyze & Initiate Protocol",
    BN: "বিশ্লেষণ করুন এবং প্রোটোকল শুরু করুন",
  },
  select_starter: {
    EN: "Select Starter Agenda",
    BN: "স্টার্টার এজেন্ডা নির্বাচন করুন",
  },
  guardrail_refusal: {
    EN: "Guardrail Refusal",
    BN: "সিস্টেম রিফিউজাল",
  },
  intent_clarification: {
    EN: "Intent Clarification Protocol",
    BN: "ইনটেন্ট ক্ল্যারিফিকেশন প্রোটোকল",
  },
  intent_text: {
    EN: "EduScholar Pro has successfully validated your request. Complete these targets to calibrate your strategic blueprints.",
    BN: "এডুস্কলার প্রো সফলভাবে আপনার অনুরোধ যাচাই করেছে। আপনার স্ট্র্যাটেজিক ব্লুপ্রিন্ট ক্যালিব্রেট করতে এই প্রশ্নগুলোর উত্তর দিন।",
  },
  compile_roadmaps: {
    EN: "Compile Academic Roadmaps",
    BN: "একাডেমিক রোডম্যাপ কম্পাইল করুন",
  },
  generating_workspace: {
    EN: "Generating Workspace...",
    BN: "ওয়ার্কস্পেস তৈরি হচ্ছে...",
  },
  placeholder_clarify: {
    EN: "State your specific academic objective or constraint...",
    BN: "আপনার নির্দিষ্ট একাডেমিক লক্ষ্য বা সীমাবদ্ধতা উল্লেখ করুন...",
  },
  sessions_history: {
    EN: "Strategic Workspaces",
    BN: "আপনার স্ট্র্যাটেজিক ওয়ার্কস্পেসসমূহ",
  },
  no_sessions: {
    EN: "No active workspaces. Enter an objective to launch.",
    BN: "কোনো সক্রিয় ওয়ার্কস্পেস নেই। শুরু করতে লক্ষ্য লিখুন।",
  },
  calibrated_inputs: {
    EN: "Calibrated System Inputs:",
    BN: "ক্যালিব্রেটেড সিস্টেম ইনপুট:",
  },
  not_compiled: {
    EN: "Blueprint Not Yet Compiled",
    BN: "ব্লুপ্রিন্ট এখনও কম্পাইল করা হয়নি",
  },
  not_compiled_desc: {
    EN: "Click below to prompt the AI Strategist core engine to structure this custom corporate asset for your workspace.",
    BN: "আপনার ওয়ার্কস্পেসের জন্য এই কাস্টম অ্যাসেটটি তৈরি করতে নিচের বাটনে ক্লিক করুন।",
  },
  generate_with_ai: {
    EN: "Generate Asset with AI",
    BN: "এআই দিয়ে তৈরি করুন",
  },
  standby_title: {
    EN: "Academic Workspace Standby",
    BN: "একাডেমিক ওয়ার্কস্পেস স্ট্যান্ডবাই",
  },
  standby_desc: {
    EN: "Enter an academic objective or learning target in the left panel to trigger the Intent Clarification Protocol and construct your tailored product blueprints.",
    BN: "ইনটেন্ট ক্ল্যারিফিকেশন প্রোটোকল সক্রিয় করতে এবং আপনার উপযুক্ত কাস্টম ব্লুপ্রিন্ট তৈরি করতে বাম প্যানেলে একাডেমিক লক্ষ্য বা প্রজেক্ট লিখুন।",
  },
  active_recall: {
    EN: "Active recall",
    BN: "অ্যাক্টিভ রিকল (Active recall)",
  },
  active_recall_desc: {
    EN: "Pedagogically optimized diagnostic quizzes and spaced checklists.",
    BN: "শিক্ষাগতভাবে অপ্টিমাইজড ডায়াগনস্টিক কুইজ এবং চেকলিস্ট।",
  },
  professional_defense: {
    EN: "Professional Defense",
    BN: "প্রফেশনাল ডিফেন্স",
  },
  professional_defense_desc: {
    EN: "Interactive laboratory SOPs, case studies, and recruiter keys.",
    BN: "ইন্টারেক্টিভ ল্যাবরেটরি SOPs, কেস স্টাডি এবং রিক্রুটার চাবিকাঠি।",
  },
  guardrail_secure: {
    EN: "Guardrail Secure",
    BN: "নিরাপদ গার্ডরেল",
  },
  guardrail_secure_desc: {
    EN: "Strict compliance with educational, student productivity targets.",
    BN: "শিক্ষা এবং প্রডাক্টিভিটি লক্ষ্যগুলোর সাথে কঠোরভাবে সামঞ্জস্যপূর্ণ।",
  },
  footer_text: {
    EN: "© 2026 EduScholar Pro. Enterprise Academic Intelligence Framework.",
    BN: "© ২০২৬ এডুস্কলার প্রো। এন্টারপ্রাইজ একাডেমিক ইন্টেলিজেন্স ফ্রেমওয়ার্ক।",
  },
};

const TAB_TRANSLATIONS: Record<AssetType, Record<"EN" | "BN", string>> = {
  [AssetType.BEST_PRACTICES]: {
    EN: "Core Principles",
    BN: "মূল নীতিমালা",
  },
  [AssetType.CHECKLIST]: {
    EN: "Interactive Checklist",
    BN: "চেকলিস্ট",
  },
  [AssetType.TEMPLATES]: {
    EN: "Workspace Templates",
    BN: "টেমপ্লেট",
  },
  [AssetType.SOP]: {
    EN: "Standard SOPs",
    BN: "স্ট্যান্ডার্ড SOPs",
  },
  [AssetType.MOCK_INTERVIEW]: {
    EN: "Oral Defense/Interview Prep",
    BN: "ডিফেন্স ও ইন্টারভিউ",
  },
  [AssetType.QUIZ]: {
    EN: "Diagnostic Quiz",
    BN: "ডায়াগনস্টিক কুইজ",
  },
  [AssetType.CASE_STUDY]: {
    EN: "Tactical Case Study",
    BN: "কেস স্টাডি",
  },
};

export default function App() {
  // Session / Project Storage States
  const [projects, setProjects] = useState<AcademicProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // Input States
  const [newQuery, setNewQuery] = useState("");
  const [isCheckingDomain, setIsCheckingDomain] = useState(false);
  const [refusalError, setRefusalError] = useState<string | null>(null);

  // Intent Clarification Protocol States
  const [clarificationData, setClarificationData] = useState<ClarificationResponse | null>(null);
  const [clarificationAnswers, setClarificationAnswers] = useState<Record<string, string>>({});

  // Active Workspace States
  const [activeTab, setActiveTab] = useState<AssetType>(AssetType.BEST_PRACTICES);
  const [isGeneratingAsset, setIsGeneratingAsset] = useState(false);

  // File Upload & Parser States
  const [academicFile, setAcademicFile] = useState<{
    name: string;
    size: string;
    type: string;
    parsedContent: string;
  } | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("eduscholar_pro_projects");
      if (stored) {
        const parsed = JSON.parse(stored) as AcademicProject[];
        setProjects(parsed);
        if (parsed.length > 0) {
          setActiveProjectId(parsed[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load sessions from localStorage", e);
    }
  }, []);

  // Save to localStorage on change
  const saveProjects = (updatedProjects: AcademicProject[]) => {
    setProjects(updatedProjects);
    try {
      localStorage.setItem("eduscholar_pro_projects", JSON.stringify(updatedProjects));
    } catch (e) {
      console.error("Failed to save sessions to localStorage", e);
    }
  };

  // Language & Translation states
  const [currentLanguage, setCurrentLanguage] = useState<"EN" | "BN">("EN");
  const [isTranslating, setIsTranslating] = useState(false);

  // Theme Toggle State & Sync
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("eduscholar_theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch (e) {
      console.error(e);
    }
    return "light";
  });

  useEffect(() => {
    try {
      localStorage.setItem("eduscholar_theme", theme);
    } catch (e) {
      console.error(e);
    }
    
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const getActiveProject = (): AcademicProject | undefined => {
    return projects.find((p) => p.id === activeProjectId);
  };

  // Trigger translation when language is Bengali and translated content doesn't exist
  useEffect(() => {
    const activeProj = getActiveProject();
    if (!activeProj || currentLanguage !== "BN") return;

    const sourceText = activeProj.generatedAssets[activeTab];
    if (!sourceText) return; // Nothing to translate yet

    const translatedText = activeProj.translatedAssets?.[activeTab];
    if (translatedText) return; // Already translated

    const performTranslation = async () => {
      setIsTranslating(true);
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: sourceText,
            targetLang: "BN",
          }),
        });

        if (!res.ok) {
          throw new Error("Translation failed");
        }

        const data = await res.json();
        const updatedTranslatedAssets = {
          ...(activeProj.translatedAssets || {}),
          [activeTab]: data.translated,
        };

        const updatedProjects = projects.map((p) => {
          if (p.id === activeProj.id) {
            return {
              ...p,
              translatedAssets: updatedTranslatedAssets,
            };
          }
          return p;
        });

        saveProjects(updatedProjects);
      } catch (err) {
        console.error("Translation error:", err);
      } finally {
        setIsTranslating(false);
      }
    };

    performTranslation();
  }, [activeProjectId, activeTab, currentLanguage]);

  // File Upload Helper Utilities
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const handleFileProcess = (file: File) => {
    if (!file) return;

    // Check file size (max 25MB)
    const maxSizeBytes = 25 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      alert("File size exceeds 25MB limit.");
      return;
    }

    // Check file extension/type (PDF, DOCX, TXT, Slides)
    const allowedExtensions = ["pdf", "docx", "txt", "pptx", "ppt", "key"];
    const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
    const isAllowed =
      allowedExtensions.includes(fileExtension) ||
      file.type.includes("pdf") ||
      file.type.includes("text") ||
      file.type.includes("document") ||
      file.type.includes("presentation") ||
      file.type.includes("msword");

    if (!isAllowed) {
      alert("Invalid file format. Please upload PDF, DOCX, TXT, or Presentation Slides.");
      return;
    }

    setIsUploadingFile(true);
    setUploadProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 15) + 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);

        // Generate Mock Extracted Concepts based on File Name
        let extConcepts = "";
        const nameLower = file.name.toLowerCase();
        if (
          nameLower.includes("consensus") ||
          nameLower.includes("distributed") ||
          nameLower.includes("raft") ||
          nameLower.includes("go")
        ) {
          extConcepts =
            "Distributed Consensus Protocols, Go Concurrency Primitives, Raft and Paxos Consensus Engines, RPC Messaging Frameworks, Network Partitioning SOPs, Active Recall Diagnostic Exams.";
        } else if (
          nameLower.includes("medical") ||
          nameLower.includes("pediatric") ||
          nameLower.includes("pathology") ||
          nameLower.includes("biology") ||
          nameLower.includes("card")
        ) {
          extConcepts =
            "Pediatric Oncology Histopathology, Neuroblastoma Stage M Identification, Genetic Biomarkers, Spaced Flashcards, Case Study Patient Diagnoses.";
        } else if (
          nameLower.includes("trade") ||
          nameLower.includes("finance") ||
          nameLower.includes("algorithmic") ||
          nameLower.includes("stock") ||
          nameLower.includes("market")
        ) {
          extConcepts =
            "Algorithmic Trading Architectures, Quantitative Backtesting Engines, Risk Management & Drawdown Protocols, Market Microstructure SOPs, Stock Volatility Metrics.";
        } else {
          const cleanName = file.name
            .replace(/\.[^/.]+$/, "")
            .replace(/[_-]/g, " ");
          extConcepts = `${cleanName} Core Curriculum Markers, Strategic Milestone Deliverables, Feynman Explanatory SOPs, Diagnostic Self-Assessment Quizzes, Industry-Aligned Oral Defense.`;
        }

        setAcademicFile({
          name: file.name,
          size: formatFileSize(file.size),
          type: file.type || `application/${fileExtension}`,
          parsedContent: `Syllabus Extracted Concepts: ${extConcepts}`,
        });
        setIsUploadingFile(false);
      } else {
        setUploadProgress(progress);
      }
    }, 100);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    setAcademicFile(null);
    setUploadProgress(0);
    setIsUploadingFile(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Initiate Academic Strategy Query (Domain Guardrail Check)
  const handleInitiate = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const queryToUse = customQuery !== undefined ? customQuery : newQuery;

    if (!queryToUse.trim()) return;

    setIsCheckingDomain(true);
    setRefusalError(null);
    setClarificationData(null);
    setClarificationAnswers({});

    // Append context of academic file if uploaded
    const finalQuery = academicFile
      ? `${queryToUse}\n\n[Syllabus Context (Document Parsing Intercepted):\n${academicFile.parsedContent}]`
      : queryToUse;

    try {
      const res = await fetch("/api/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: finalQuery }),
      });

      if (!res.ok) {
        throw new Error("Server communication failed.");
      }

      const data = (await res.json()) as ClarificationResponse;

      if (!data.isAllowed) {
        setRefusalError(data.refusalMessage);
      } else {
        setClarificationData(data);
        // Initialize answer states
        const initialAnswers: Record<string, string> = {};
        data.questions.forEach((q) => {
          initialAnswers[q] = "";
        });
        setClarificationAnswers(initialAnswers);
      }
    } catch (err: any) {
      console.error(err);
      setRefusalError(
        "An unexpected system fault occurred while evaluating academic guardrails. Please try again."
      );
    } finally {
      setIsCheckingDomain(false);
    }
  };

  // Finalize Intent Clarification and Create Workspace Project
  const handleFinalizeClarification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clarificationData) return;

    // Validate that all questions are answered
    const unanswered = clarificationData.questions.some(
      (q) => !clarificationAnswers[q]?.trim()
    );
    if (unanswered) {
      alert(
        "Please provide an answer to each strategic question to formulate the roadmap."
      );
      return;
    }

    setIsGeneratingAsset(true);

    try {
      // Create answers payload incorporating file parsed concepts if applicable
      const answersToSave = { ...clarificationAnswers };
      if (academicFile) {
        answersToSave["Syllabus Extracted Concepts"] = academicFile.parsedContent;
      }

      const finalPivotedQuery = academicFile
        ? `[Syllabus Parser] ${academicFile.name} — ${clarificationData.pivotedQuery}`
        : clarificationData.pivotedQuery;

      // 1. Create a skeleton academic project
      const newProj: AcademicProject = {
        id: "proj-" + Date.now(),
        timestamp: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        originalQuery: newQuery,
        pivotedQuery: finalPivotedQuery,
        answers: answersToSave,
        generatedAssets: {},
        academicFile: academicFile ? { ...academicFile } : undefined,
      };

      // 2. Fetch the default first asset (Best Practices) to seed the workspace
      const res = await fetch("/api/generate-asset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalQuery: newProj.originalQuery,
          pivotedQuery: newProj.pivotedQuery,
          answers: newProj.answers,
          assetType: AssetType.BEST_PRACTICES,
        }),
      });

      if (!res.ok) {
        throw new Error("Asset generation failed.");
      }

      const assetData = await res.json();
      newProj.generatedAssets[AssetType.BEST_PRACTICES] = assetData.markdown;

      // 3. Update states
      const updatedList = [newProj, ...projects];
      saveProjects(updatedList);
      setActiveProjectId(newProj.id);
      setActiveTab(AssetType.BEST_PRACTICES);

      // Reset wizard inputs & file
      setNewQuery("");
      setAcademicFile(null);
      setClarificationData(null);
      setClarificationAnswers({});
    } catch (err: any) {
      console.error(err);
      alert(
        "Failed to compile the educational roadmap. Please check server logs."
      );
    } finally {
      setIsGeneratingAsset(false);
    }
  };

  // Generate an asset on-demand when student selects a tab
  const handleTabChange = async (tab: AssetType) => {
    setActiveTab(tab);
    const activeProj = getActiveProject();
    if (!activeProj) return;

    // If already generated, don't generate again
    if (activeProj.generatedAssets[tab]) return;

    setIsGeneratingAsset(true);
    try {
      const res = await fetch("/api/generate-asset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalQuery: activeProj.originalQuery,
          pivotedQuery: activeProj.pivotedQuery,
          answers: activeProj.answers,
          assetType: tab,
        }),
      });

      if (!res.ok) {
        throw new Error("Workspace asset generation failed.");
      }

      const data = await res.json();
      
      const updated = projects.map((p) => {
        if (p.id === activeProj.id) {
          return {
            ...p,
            generatedAssets: {
              ...p.generatedAssets,
              [tab]: data.markdown,
            },
          };
        }
        return p;
      });
      saveProjects(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAsset(false);
    }
  };

  // Handle Updates to Checklist Progress
  const handleChecklistUpdate = (updatedState: Record<string, boolean>) => {
    const activeProj = getActiveProject();
    if (!activeProj) return;

    const updated = projects.map((p) => {
      if (p.id === activeProj.id) {
        return {
          ...p,
          checklistState: updatedState,
        };
      }
      return p;
    });
    saveProjects(updated);
  };

  // Handle Updates to Case Study Responses
  const handleCaseStudyUpdate = (caseAnswers: Record<string, string>) => {
    const activeProj = getActiveProject();
    if (!activeProj) return;

    const updated = projects.map((p) => {
      if (p.id === activeProj.id) {
        return {
          ...p,
          answers: {
            ...p.answers,
            case_study_response1: caseAnswers.response1,
            case_study_response2: caseAnswers.response2,
            case_study_response3: caseAnswers.response3,
          },
        };
      }
      return p;
    });
    saveProjects(updated);
  };

  // Handle Updates to Template Sandbox code files
  const handleSandboxUpdate = (updatedSandboxState: Record<string, string>) => {
    const activeProj = getActiveProject();
    if (!activeProj) return;

    const updated = projects.map((p) => {
      if (p.id === activeProj.id) {
        return {
          ...p,
          sandboxState: updatedSandboxState,
        };
      }
      return p;
    });
    saveProjects(updated);
  };

  // Handle Updates to Mock Interview Oral Defense testing state
  const handleMockInterviewUpdate = (updatedState: any) => {
    const activeProj = getActiveProject();
    if (!activeProj) return;

    const updated = projects.map((p) => {
      if (p.id === activeProj.id) {
        return {
          ...p,
          mockInterviewState: updatedState,
        };
      }
      return p;
    });
    saveProjects(updated);
  };

  // Delete a workspace project from history
  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this educational workspace?")) {
      const filtered = projects.filter((p) => p.id !== id);
      saveProjects(filtered);
      if (activeProjectId === id) {
        setActiveProjectId(filtered.length > 0 ? filtered[0].id : null);
      }
    }
  };

  const activeProject = getActiveProject();
  const activeContent = currentLanguage === "BN"
    ? (activeProject?.translatedAssets?.[activeTab] || "")
    : (activeProject?.generatedAssets[activeTab] || "");

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col antialiased transition-colors duration-300">
      {/* 1. Header / Top Brand Navigation */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800/80 sticky top-0 z-40 transition-colors duration-300" id="header_section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-md">
              <GraduationCap className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 font-display flex items-center gap-2">
                {TRANSLATIONS.app_title[currentLanguage]}
                <span className="text-[10px] font-mono font-medium bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Enterprise Strategist
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-light">
                {TRANSLATIONS.app_subtitle[currentLanguage]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 self-end sm:self-auto text-xs text-slate-500 dark:text-slate-400 font-mono">
            {/* Sun / Moon Theme Toggle */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer flex items-center justify-center shadow-sm"
              id="theme_toggle_btn"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-500" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
            </button>

            <span className="text-slate-300 dark:text-slate-700">|</span>

            {/* Bengali / English Language Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-700 shadow-inner" id="lang_toggle">
              <button
                onClick={() => setCurrentLanguage("EN")}
                className={`px-3 py-1 rounded-md text-[10px] font-bold tracking-wider transition-all cursor-pointer ${
                  currentLanguage === "EN"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                ENG
              </button>
              <button
                onClick={() => setCurrentLanguage("BN")}
                className={`px-3 py-1 rounded-md text-[10px] font-bold tracking-wider transition-all cursor-pointer ${
                  currentLanguage === "BN"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                বাংলা
              </button>
            </div>

            <span className="text-slate-300 dark:text-slate-700">|</span>

            <span>{TRANSLATIONS.system_state[currentLanguage]} <span className="text-emerald-600 font-medium font-sans">{TRANSLATIONS.active[currentLanguage]}</span></span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span>{TRANSLATIONS.local_sync[currentLanguage]} <span className="text-slate-700 dark:text-slate-300 font-medium font-sans">{TRANSLATIONS.local_db[currentLanguage]}</span></span>
          </div>
        </div>
      </header>

      {/* 2. Main Dashboard Layout Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Sessions History & New Strategy Wizard (Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Section: Academic Strategy Input Form */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5" id="strategy_input_box">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs font-bold tracking-widest text-slate-400 uppercase font-display">
                  {TRANSLATIONS.initiate_strategy[currentLanguage]}
                </h2>
              </div>
              {clarificationData && (
                <button
                  onClick={() => {
                    setClarificationData(null);
                    setClarificationAnswers({});
                  }}
                  className="text-xs font-mono text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {TRANSLATIONS.cancel[currentLanguage]}
                </button>
              )}
            </div>

            {/* Standard Strategy Wizard Steps */}
            {!clarificationData ? (
              <form onSubmit={(e) => handleInitiate(e)} className="space-y-4">
                {/* File Upload Zone */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    Document Summarizer (Syllabus/Notes Parser)
                  </label>
                  {isUploadingFile ? (
                    <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 animate-pulse">
                          <File className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-semibold text-slate-800 truncate">
                            {TRANSLATIONS.uploading[currentLanguage]}
                          </h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {uploadProgress}%
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-1.5 rounded-full transition-all duration-100"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  ) : academicFile ? (
                    <div className="border border-indigo-100 rounded-xl p-3 bg-indigo-50/25 flex items-center justify-between gap-3 shadow-sm hover:border-indigo-200 transition-colors">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100/60 flex items-center justify-center text-indigo-600">
                          <File className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4
                            className="text-xs font-semibold text-indigo-950 truncate font-display"
                            title={academicFile.name}
                          >
                            {academicFile.name}
                          </h4>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] font-mono text-indigo-500 font-medium">
                              {academicFile.size}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-indigo-300" />
                            <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 uppercase tracking-wide">
                              Queued
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Remove File"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-300 relative group flex flex-col items-center justify-center gap-1.5 ${
                        isDragActive
                          ? "border-indigo-600 bg-indigo-50/50 scale-[0.98]"
                          : "border-slate-200 hover:border-slate-300 bg-slate-50/30 hover:bg-slate-50/80"
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".pdf,.docx,.txt,.pptx,.ppt,.key,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                      />
                      <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform duration-300">
                        <UploadCloud className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-slate-800 font-display">
                          {TRANSLATIONS.drag_drop_title[currentLanguage]}
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-0.5 leading-normal max-w-[240px] mx-auto">
                          {TRANSLATIONS.drag_drop_subtitle[currentLanguage]}
                        </p>
                        <span className="text-[9px] font-mono font-medium text-indigo-500 bg-indigo-50/50 px-2.5 py-0.5 rounded-full mt-2 inline-block">
                          {TRANSLATIONS.click_to_browse[currentLanguage]}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 font-mono">
                    {TRANSLATIONS.describe_objective[currentLanguage]}
                  </label>
                  <textarea
                    value={newQuery}
                    onChange={(e) => {
                      setNewQuery(e.target.value);
                      if (refusalError) setRefusalError(null);
                    }}
                    placeholder={TRANSLATIONS.placeholder_textarea[currentLanguage]}
                    className="w-full h-32 p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white resize-none text-slate-800 placeholder-slate-400 transition-all leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    isCheckingDomain ||
                    isUploadingFile ||
                    (!newQuery.trim() && !academicFile)
                  }
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isCheckingDomain ? (
                    <>
                      <Zap className="w-4 h-4 animate-bounce" />
                      <span>{TRANSLATIONS.verifying_domain[currentLanguage]}</span>
                    </>
                  ) : (
                    <>
                      <span>{TRANSLATIONS.analyze_initiate[currentLanguage]}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* Intent Clarification Protocol Flow */
              <form onSubmit={handleFinalizeClarification} className="space-y-5">
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex gap-3">
                  <HelpCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-indigo-950 font-display">
                      {TRANSLATIONS.intent_clarification[currentLanguage]}
                    </h4>
                    <p className="text-xs text-indigo-700 mt-1 leading-relaxed">
                      {TRANSLATIONS.intent_text[currentLanguage]}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {clarificationData.questions.map((question, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <label className="block text-xs font-medium text-slate-700 leading-normal">
                        {idx + 1}. {question}
                      </label>
                      <input
                        type="text"
                        value={clarificationAnswers[question] || ""}
                        onChange={(e) =>
                          setClarificationAnswers({
                            ...clarificationAnswers,
                            [question]: e.target.value,
                          })
                        }
                        placeholder={TRANSLATIONS.placeholder_clarify[currentLanguage]}
                        className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white text-slate-800 placeholder-slate-400"
                        required
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isGeneratingAsset}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  {isGeneratingAsset ? (
                    <>
                      <Zap className="w-4 h-4 animate-spin" />
                      <span>{TRANSLATIONS.generating_workspace[currentLanguage]}</span>
                    </>
                  ) : (
                    <>
                      <span>{TRANSLATIONS.compile_roadmaps[currentLanguage]}</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Strict Domain Refusal Alert Display */}
            {refusalError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3 text-red-800 shadow-sm">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold font-display uppercase tracking-wider">{TRANSLATIONS.guardrail_refusal[currentLanguage]}</h4>
                  <p className="text-xs text-red-700 leading-relaxed font-sans">{refusalError}</p>
                </div>
              </div>
            )}
          </div>

          {/* Predefined High-Quality Academic Demos */}
          {!clarificationData && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Compass className="w-4 h-4 text-indigo-500" />
                <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase font-display">
                  {TRANSLATIONS.select_starter[currentLanguage]}
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2.5">
                {EXAMPLES.map((ex, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setNewQuery(ex.query);
                      handleInitiate(undefined, ex.query);
                    }}
                    className="flex flex-col items-start p-3 bg-slate-50 border border-slate-200/60 rounded-xl hover:border-slate-300 hover:bg-slate-100/50 text-left transition-all"
                  >
                    <span className="text-[10px] font-semibold text-indigo-600 font-mono uppercase tracking-wide">
                      {ex.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 mt-1 font-display">
                      {ex.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Section: Academic Session Workspaces History */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 flex-1 flex flex-col min-h-[220px]" id="sessions_history_box">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-slate-500" />
                <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase font-display">
                  {TRANSLATIONS.sessions_history[currentLanguage]}
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                {projects.length}
              </span>
            </div>

            {projects.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-2">
                  <BookOpen className="w-5 h-5" />
                </div>
                <p className="text-xs text-slate-400 italic">{TRANSLATIONS.no_sessions[currentLanguage]}</p>
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto max-h-[300px] flex-1">
                {projects.map((proj) => {
                  const isActive = proj.id === activeProjectId;
                  return (
                    <div
                      key={proj.id}
                      onClick={() => {
                        setActiveProjectId(proj.id);
                        // Pick first compiled asset tab
                        const keys = Object.keys(proj.generatedAssets);
                        if (keys.length > 0) {
                          setActiveTab(keys[0] as AssetType);
                        } else {
                          setActiveTab(AssetType.BEST_PRACTICES);
                        }
                      }}
                      className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition-all ${
                        isActive
                          ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                          : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <div className="space-y-0.5 pr-2 overflow-hidden flex-1">
                        <h4 className={`text-xs font-semibold truncate font-display ${isActive ? "text-white" : "text-slate-800"}`}>
                          {proj.pivotedQuery || proj.originalQuery}
                        </h4>
                        <p className={`text-[10px] font-mono ${isActive ? "text-indigo-200" : "text-slate-400"}`}>
                          {proj.timestamp}
                        </p>
                      </div>
                      <button
                        onClick={(e) => handleDeleteProject(proj.id, e)}
                        className={`p-1.5 rounded-lg hover:bg-red-500 hover:text-white transition-colors cursor-pointer ${
                          isActive ? "text-slate-400" : "text-slate-300"
                        }`}
                        title="Delete Workspace"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Strategic Workspace (Span 8) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {(isCheckingDomain || isGeneratingAsset) && academicFile ? (
            /* Enterprise Skeleton Loading State */
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 space-y-8 flex flex-col min-h-[500px] animate-pulse">
              
              {/* Pulsing Header */}
              <div className="space-y-3 pb-5 border-b border-slate-100">
                <div className="h-5 bg-indigo-100 rounded-md w-36" />
                <div className="h-8 bg-slate-200 rounded-lg w-3/4" />
                <div className="h-4 bg-slate-100 rounded-md w-1/2" />
              </div>

              {/* Loader Badge with target text */}
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
                  <Sparkles className="w-5 h-5 text-indigo-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-indigo-950 font-display">
                    EduScholar Pro Engine parsing document layout...
                  </h4>
                  <p className="text-xs text-indigo-600 mt-1 font-medium font-sans">
                    Extracting core curriculum markers & structuring academic blueprints.
                  </p>
                </div>
              </div>

              {/* Grid of Skeleton Cards representing outputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-100 rounded-xl p-4 space-y-3 bg-slate-50/30">
                  <div className="h-3 bg-slate-200 rounded-md w-1/3" />
                  <div className="h-4 bg-slate-100 rounded-md w-5/6" />
                  <div className="h-4 bg-slate-100 rounded-md w-2/3" />
                </div>
                <div className="border border-slate-100 rounded-xl p-4 space-y-3 bg-slate-50/30">
                  <div className="h-3 bg-slate-200 rounded-md w-1/4" />
                  <div className="h-4 bg-slate-100 rounded-md w-3/4" />
                  <div className="h-4 bg-slate-100 rounded-md w-1/2" />
                </div>
                <div className="border border-slate-100 rounded-xl p-4 space-y-3 bg-slate-50/30 sm:col-span-2">
                  <div className="h-3 bg-slate-200 rounded-md w-1/5" />
                  <div className="h-4 bg-slate-100 rounded-md w-11/12" />
                  <div className="h-4 bg-slate-100 rounded-md w-3/4" />
                </div>
              </div>

              {/* Mini progress line */}
              <div className="pt-4 flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span>INTEL_PARSER_ACTIVE_RECALL</span>
                <span>SECURE_COMPLIANCE_ALIGNED</span>
              </div>
            </div>
          ) : activeProject ? (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-6 flex flex-col min-h-[500px]">
              
              {/* Workspace Title & Strategy Scope */}
              <div className="border-b border-slate-100 pb-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                      ACTIVE STRATEGIST AGENDUMS
                    </span>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 font-display mt-2">
                      {activeProject.pivotedQuery}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 self-start sm:self-auto">
                    <button
                      onClick={() => {
                        setActiveProjectId(null);
                        setClarificationData(null);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Query</span>
                    </button>
                  </div>
                </div>

                {/* Scope Details Block */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/60 rounded-xl text-xs space-y-2">
                  <span className="font-semibold text-slate-700 font-mono block">Calibrated System Inputs:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600 font-sans">
                    {Object.entries(activeProject.answers)
                      .filter(([k]) => !k.startsWith("case_study_response"))
                      .map(([q, a], idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 border rounded-lg transition-all ${
                            q === "Syllabus Extracted Concepts"
                              ? "bg-indigo-50/40 border-indigo-200 shadow-sm sm:col-span-2"
                              : "bg-white border-slate-200"
                          }`}
                        >
                          <span
                            className={`font-medium block leading-tight text-[10px] flex items-center gap-1 ${
                              q === "Syllabus Extracted Concepts"
                                ? "text-indigo-600 font-semibold"
                                : "text-slate-400"
                            }`}
                          >
                            {q === "Syllabus Extracted Concepts" && (
                              <File className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                            )}
                            {q}
                            {q === "Syllabus Extracted Concepts" && (
                              <span className="ml-auto text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-1.5 py-0.5 uppercase font-mono tracking-wider font-bold">
                                Syllabus Aligned
                              </span>
                            )}
                          </span>
                          <span
                            className={`font-medium mt-1 block leading-relaxed ${
                              q === "Syllabus Extracted Concepts"
                                ? "text-indigo-950 font-sans text-xs"
                                : "text-slate-700"
                            }`}
                          >
                            {a}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Workspace Navigation Tabs */}
              <div className="flex items-center overflow-x-auto gap-1 border-b border-slate-200 pb-px font-display scrollbar-none">
                {[
                  { id: AssetType.BEST_PRACTICES, label: TAB_TRANSLATIONS[AssetType.BEST_PRACTICES][currentLanguage], icon: BookOpen },
                  { id: AssetType.CHECKLIST, label: TAB_TRANSLATIONS[AssetType.CHECKLIST][currentLanguage], icon: CheckSquare },
                  { id: AssetType.TEMPLATES, label: TAB_TRANSLATIONS[AssetType.TEMPLATES][currentLanguage], icon: Layers },
                  { id: AssetType.SOP, label: TAB_TRANSLATIONS[AssetType.SOP][currentLanguage], icon: FileText },
                  { id: AssetType.MOCK_INTERVIEW, label: TAB_TRANSLATIONS[AssetType.MOCK_INTERVIEW][currentLanguage], icon: Briefcase },
                  { id: AssetType.QUIZ, label: TAB_TRANSLATIONS[AssetType.QUIZ][currentLanguage], icon: HelpCircle },
                  { id: AssetType.CASE_STUDY, label: TAB_TRANSLATIONS[AssetType.CASE_STUDY][currentLanguage], icon: Award },
                ].map((tab) => {
                  const IconComp = tab.icon;
                  const isTabActive = activeTab === tab.id;
                  const isCompiled = !!activeProject.generatedAssets[tab.id];

                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleTabChange(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                        isTabActive
                          ? "border-slate-900 text-slate-900"
                          : "border-transparent text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <IconComp className="w-4 h-4 flex-shrink-0" />
                      <span>{tab.label}</span>
                      {isCompiled && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Blueprint Generated" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab Workspace Canvas */}
              <div className="flex-1 flex flex-col min-h-[380px]">
                {isGeneratingAsset ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                    <div className="relative w-12 h-12 mb-4">
                      <Zap className="w-12 h-12 text-indigo-600 animate-spin absolute" />
                      <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 font-display">
                      Formulating Strategic Academic Blueprint
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mt-1 leading-normal">
                      EduScholar Pro is leveraging standard academic frameworks (Feynman, Bloom's Taxonomy, Spaced Repetition) to tailor your documents...
                    </p>
                  </div>
                ) : isTranslating && !activeProject.translatedAssets?.[activeTab] ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
                    <div className="relative w-12 h-12 mb-4">
                      <Zap className="w-12 h-12 text-indigo-600 animate-spin absolute" />
                      <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 font-display">
                      Translating Workspace to Bengali (বাংলায় অনুবাদ করা হচ্ছে)...
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mt-1 leading-normal">
                      আমাদের এআই আপনার জন্য টেকনিক্যাল এবং একাডেমিক টার্মস ঠিক রেখে নিখুঁত বাংলা অনুবাদ তৈরি করছে...
                    </p>
                  </div>
                ) : activeProject.generatedAssets[activeTab] ? (
                  /* Custom Interactive Blueprint Renderers */
                  <div className="space-y-4">
                    {activeTab === AssetType.CHECKLIST ? (
                      <InteractiveChecklist
                        markdown={activeContent}
                        onUpdate={handleChecklistUpdate}
                        savedState={activeProject.checklistState}
                      />
                    ) : activeTab === AssetType.QUIZ ? (
                      <InteractiveQuiz markdown={activeContent} />
                    ) : activeTab === AssetType.MOCK_INTERVIEW ? (
                      <OralDefenseQuiz
                        markdown={activeContent}
                        currentLanguage={currentLanguage}
                        onUpdate={handleMockInterviewUpdate}
                        savedState={activeProject.mockInterviewState}
                      />
                    ) : activeTab === AssetType.CASE_STUDY ? (
                      <InteractiveCaseStudy
                        markdown={activeContent}
                        onUpdate={handleCaseStudyUpdate}
                        savedAnswers={{
                          response1: activeProject.answers.case_study_response1,
                          response2: activeProject.answers.case_study_response2,
                          response3: activeProject.answers.case_study_response3,
                        }}
                      />
                    ) : activeTab === AssetType.TEMPLATES ? (
                      <TemplateSandboxEditor
                        markdown={activeContent}
                        onUpdate={handleSandboxUpdate}
                        savedState={activeProject.sandboxState}
                      />
                    ) : (
                      <MarkdownView
                        content={activeContent}
                        filename={`${activeProject.id}_${activeTab.toLowerCase()}.md`}
                      />
                    )}
                  </div>
                ) : (
                  /* Trigger State to load Asset On-Demand */
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                    <Sparkles className="w-10 h-10 text-indigo-500 mb-3" />
                    <h3 className="text-sm font-semibold text-slate-800 font-display">
                      {TRANSLATIONS.not_compiled[currentLanguage]}
                    </h3>
                    <p className="text-xs text-slate-400 max-w-xs mt-1 leading-normal">
                      {TRANSLATIONS.not_compiled_desc[currentLanguage]}
                    </p>
                    <button
                      onClick={() => handleTabChange(activeTab)}
                      className="mt-4 py-2 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                    >
                      <span>{TRANSLATIONS.generate_with_ai[currentLanguage]}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Standby State / Empty Workspace Layout */
            <div className="flex-1 border-2 border-dashed border-slate-200 bg-white rounded-2xl flex flex-col items-center justify-center p-12 text-center min-h-[500px]">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4 shadow-sm">
                <GraduationCap className="w-9 h-9" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-display">
                {TRANSLATIONS.standby_title[currentLanguage]}
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
                {TRANSLATIONS.standby_desc[currentLanguage]}
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl text-left">
                <div className="p-3 border border-slate-200/80 rounded-xl bg-slate-50/50">
                  <span className="text-[10px] font-bold text-indigo-600 font-mono block uppercase">
                    {TRANSLATIONS.active_recall[currentLanguage]}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                    {TRANSLATIONS.active_recall_desc[currentLanguage]}
                  </p>
                </div>
                <div className="p-3 border border-slate-200/80 rounded-xl bg-slate-50/50">
                  <span className="text-[10px] font-bold text-indigo-600 font-mono block uppercase">
                    {TRANSLATIONS.professional_defense[currentLanguage]}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                    {TRANSLATIONS.professional_defense_desc[currentLanguage]}
                  </p>
                </div>
                <div className="p-3 border border-slate-200/80 rounded-xl bg-slate-50/50">
                  <span className="text-[10px] font-bold text-indigo-600 font-mono block uppercase">
                    {TRANSLATIONS.guardrail_secure[currentLanguage]}
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                    {TRANSLATIONS.guardrail_secure_desc[currentLanguage]}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* 3. Footer / Institutional Credit */}
      <footer className="bg-white border-t border-slate-200/80 py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
          <p>{TRANSLATIONS.footer_text[currentLanguage]}</p>
          <div className="flex items-center gap-3">
            <span className="hover:text-slate-600 cursor-help" title="Bloom's Taxonomy, active recall, Feynman strategy">Pedagogical Core</span>
            <span>•</span>
            <span className="hover:text-slate-600 cursor-help" title="Zero trackers, client data completely sandboxed">Privacy Secure</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
