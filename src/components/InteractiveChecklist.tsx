import { useState, useEffect } from "react";
import { 
  Check, 
  ChevronDown, 
  ChevronUp, 
  RefreshCw, 
  ListTodo, 
  CheckCircle2, 
  Activity, 
  AlertTriangle,
  Info
} from "lucide-react";

interface InteractiveChecklistProps {
  markdown: string;
  onUpdate: (updatedState: Record<string, boolean>) => void;
  savedState?: Record<string, boolean>;
}

interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
  phase: string;
  priority: "High" | "Medium" | "Low";
}

// Deterministic task priority parser based on key pedagogical & engineering terms
function getTaskPriority(text: string): "High" | "Medium" | "Low" {
  const lowercase = text.toLowerCase();
  
  // Critical primary items
  if (
    lowercase.includes("critical") ||
    lowercase.includes("consensus") ||
    lowercase.includes("core") ||
    lowercase.includes("primary") ||
    lowercase.includes("security") ||
    lowercase.includes("algorithm") ||
    lowercase.includes("implement") ||
    lowercase.includes("build") ||
    lowercase.includes("essential") ||
    lowercase.includes("mechanism") ||
    lowercase.includes("usmle") ||
    lowercase.includes("oncology")
  ) {
    return "High";
  }
  
  // Secondary configuration or evaluation items
  if (
    lowercase.includes("setup") ||
    lowercase.includes("config") ||
    lowercase.includes("design") ||
    lowercase.includes("test") ||
    lowercase.includes("verify") ||
    lowercase.includes("schedule") ||
    lowercase.includes("calibrate") ||
    lowercase.includes("validation") ||
    lowercase.includes("inverse") ||
    lowercase.includes("kinematics")
  ) {
    return "Medium";
  }
  
  // Auxiliary or review tasks
  return "Low";
}

export default function InteractiveChecklist({
  markdown,
  onUpdate,
  savedState = {},
}: InteractiveChecklistProps) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({});

  // Parse markdown tasks whenever the markdown prop or savedState changes
  useEffect(() => {
    const lines = markdown.split("\n");
    let currentPhase = "General Execution Tasks";
    const parsedItems: ChecklistItem[] = [];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Intercept headers as execution phases
      if (trimmed.startsWith("#") || trimmed.startsWith("###") || trimmed.startsWith("##")) {
        currentPhase = trimmed.replace(/^[#\s\d\.\-\:]+/, "").trim();
        return;
      }

      // Intercept markdown checkbox list items
      const match = trimmed.match(/^-\s*\[([ xX]*)\]\s*(.*)$/);
      if (match) {
        const checkedChar = match[1].trim().toLowerCase();
        const text = match[2].trim();
        const id = `${currentPhase}-${text.substring(0, 30)}-${index}`;
        const isChecked = savedState[id] !== undefined ? savedState[id] : checkedChar === "x";
        
        parsedItems.push({
          id,
          text,
          checked: isChecked,
          phase: currentPhase,
          priority: getTaskPriority(text),
        });
      }
    });

    setItems(parsedItems);

    // Initialize all parsed phases as expanded by default
    const uniquePhases = Array.from(new Set(parsedItems.map((i) => i.phase)));
    setExpandedPhases((prev) => {
      const updated = { ...prev };
      uniquePhases.forEach((p) => {
        if (updated[p] === undefined) {
          updated[p] = true;
        }
      });
      return updated;
    });
  }, [markdown]);

  // Handle checking/unchecking of a checklist row
  const handleToggle = (id: string) => {
    const updated = items.map((item) => {
      if (item.id === id) {
        return { ...item, checked: !item.checked };
      }
      return item;
    });
    setItems(updated);

    // Propagate state updates up to parent context (App.tsx) for persistent browser storage
    const newState: Record<string, boolean> = {};
    updated.forEach((item) => {
      newState[item.id] = item.checked;
    });
    onUpdate(newState);
  };

  // Collapse/Expand an entire phase group
  const togglePhase = (phase: string) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [phase]: !prev[phase],
    }));
  };

  // Reset all tasks in the active project checklist
  const handleReset = () => {
    if (confirm("Reset progress for all checklist tasks in this workspace?")) {
      const updated = items.map((item) => ({ ...item, checked: false }));
      setItems(updated);
      
      const newState: Record<string, boolean> = {};
      updated.forEach((item) => {
        newState[item.id] = false;
      });
      onUpdate(newState);
    }
  };

  if (items.length === 0) {
    return (
      <div className="p-8 border border-slate-200 rounded-2xl bg-white text-center shadow-sm">
        <ListTodo className="w-8 h-8 text-slate-300 mx-auto mb-3" />
        <p className="text-sm text-slate-500 font-medium">No checklist tasks detected in this template.</p>
        <p className="text-xs text-slate-400 mt-1">Make sure you have compiled the checklist asset successfully.</p>
      </div>
    );
  }

  // Real-Time calculations
  const totalCount = items.length;
  const completedCount = items.filter((i) => i.checked).length;
  const remainingCount = totalCount - completedCount;
  const progressPercent = Math.round((completedCount / totalCount) * 100) || 0;

  const phases = Array.from(new Set(items.map((i) => i.phase)));

  return (
    <div className="space-y-6">
      
      {/* 1. Progress Header Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6" id="progress_header_panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-semibold text-slate-900 font-display">Academic Milestone Tracker</h3>
            </div>
            
            {/* Real-Time Progress Metric */}
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-extrabold tracking-tight text-slate-950 font-display">
                {progressPercent}%
              </span>
              <span className="text-sm font-semibold text-emerald-600 font-mono">
                Complete
              </span>
            </div>

            {/* Micro Stats Columns */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 mt-4">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Total Targets</span>
                <span className="text-sm font-bold text-slate-800 font-display">{totalCount}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Completed</span>
                <span className="text-sm font-bold text-emerald-600 font-display">{completedCount}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-wider">Remaining</span>
                <span className="text-sm font-bold text-indigo-600 font-display">{remainingCount}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-stretch md:items-end gap-3 w-full md:w-auto">
            {/* Dynamic Visual Progress Bar */}
            <div className="w-full md:w-64 bg-slate-100 rounded-full h-3 overflow-hidden relative border border-slate-200/50">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500 ease-out shadow-sm"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between md:justify-end gap-3 text-xs text-slate-500">
              <span className="font-mono text-[10px]">
                {completedCount}/{totalCount} milestones checked
              </span>
              <button
                onClick={handleReset}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset All</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Phased Accordion List */}
      <div className="space-y-4" id="phased_accordion_list">
        {phases.map((phase) => {
          const phaseItems = items.filter((i) => i.phase === phase);
          const phaseCompleted = phaseItems.filter((i) => i.checked).length;
          const isExpanded = !!expandedPhases[phase];
          const phaseProgress = Math.round((phaseCompleted / phaseItems.length) * 100) || 0;

          return (
            <div 
              key={phase} 
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm transition-all duration-200"
            >
              {/* Expandable Phase Accordion Header */}
              <div
                onClick={() => togglePhase(phase)}
                className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/70 border-b border-slate-200/50 cursor-pointer select-none transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0 pr-3">
                  <div className="p-1 bg-slate-200/60 rounded-md text-slate-500 flex-shrink-0">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-display truncate">
                      {phase}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] font-mono text-slate-400">
                        {phaseCompleted} of {phaseItems.length} completed
                      </span>
                      <span className="text-slate-300 text-[9px]">•</span>
                      <span className={`text-[10px] font-mono font-semibold ${phaseProgress === 100 ? "text-emerald-600" : "text-indigo-600"}`}>
                        {phaseProgress}% Done
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Phase Mini Progress indicator pill */}
                  <div className="hidden sm:block w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-slate-700 h-full transition-all duration-300"
                      style={{ width: `${phaseProgress}%` }}
                    />
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                </div>
              </div>

              {/* Accordion Content Panel */}
              {isExpanded && (
                <div className="p-4 bg-white divide-y divide-slate-100">
                  {phaseItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleToggle(item.id)}
                      className={`flex items-start justify-between gap-4 py-3 px-2.5 rounded-lg cursor-pointer transition-all select-none group ${
                        item.checked
                          ? "bg-slate-50/50 opacity-75"
                          : "hover:bg-slate-50/30"
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        {/* Clickable Custom Checkbox Component */}
                        <div className="mt-0.5 flex-shrink-0">
                          {item.checked ? (
                            <div className="w-5 h-5 rounded-md border-2 border-emerald-600 bg-emerald-600 flex items-center justify-center transition-all shadow-sm">
                              <Check className="w-3.5 h-3.5 text-white stroke-[3.5px]" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-md border-2 border-slate-300 group-hover:border-slate-400 flex items-center justify-center transition-all bg-white" />
                          )}
                        </div>

                        {/* Task Description Text with Conditional Line-Through styling */}
                        <span
                          className={`text-xs sm:text-sm font-medium leading-relaxed break-words ${
                            item.checked 
                              ? "line-through text-slate-400" 
                              : "text-slate-800"
                          }`}
                        >
                          {item.text}
                        </span>
                      </div>

                      {/* Micro-badge Priority Level Indicator */}
                      <div className="flex-shrink-0">
                        {item.priority === "High" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold font-mono uppercase text-rose-700 bg-rose-50 border border-rose-200/60 rounded-full">
                            <span className="w-1 h-1 rounded-full bg-rose-600" />
                            High
                          </span>
                        )}
                        {item.priority === "Medium" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold font-mono uppercase text-amber-700 bg-amber-50 border border-amber-200/60 rounded-full">
                            <span className="w-1 h-1 rounded-full bg-amber-600" />
                            Medium
                          </span>
                        )}
                        {item.priority === "Low" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold font-mono uppercase text-slate-600 bg-slate-50 border border-slate-200/60 rounded-full">
                            <span className="w-1 h-1 rounded-full bg-slate-400" />
                            Low
                          </span>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Instructional Pedagogical Note */}
      <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 flex gap-3">
        <Info className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
          <strong>Strategic Methodology:</strong> Checking off these milestones triggers active synthesis. Complete tasks sequentially to adhere strictly to the cognitive development phases of Bloom's Taxonomy.
        </p>
      </div>

    </div>
  );
}
