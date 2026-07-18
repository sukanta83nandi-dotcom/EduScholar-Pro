import { useState } from "react";
import Markdown from "react-markdown";
import { HelpCircle, CheckCircle, AlertCircle, Eye, EyeOff } from "lucide-react";

interface InteractiveQuizProps {
  markdown: string;
}

export default function InteractiveQuiz({ markdown }: InteractiveQuizProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [isGraded, setIsGraded] = useState(false);

  // Safely extract the number of questions by finding lines starting with "1.", "2.", etc.
  const questionMatches = markdown.match(/^\d+[\.\)]\s/gm) || [];
  const questionCount = questionMatches.length || 5; // Default to 5 if none found

  const handleSelectOption = (qIndex: number, option: string) => {
    if (isGraded) return; // Prevent change after grading
    setSelectedAnswers({
      ...selectedAnswers,
      [qIndex]: option,
    });
  };

  const handleGrade = () => {
    setIsGraded(true);
    setShowAnswerKey(true);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsGraded(false);
    setShowAnswerKey(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Pane: Quiz Questions (Markdown) */}
      <div className="lg:col-span-7 border border-slate-200 rounded-xl bg-white p-6 shadow-sm overflow-y-auto max-h-[60vh] markdown-body">
        <Markdown>{markdown}</Markdown>
      </div>

      {/* Right Pane: Interactive Answer Board */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="border border-slate-200 rounded-xl bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <HelpCircle className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-900 font-display">Diagnostic Answer Sheet</h3>
            </div>
            <p className="text-xs text-slate-500 mb-6">
              Review the questions on the left, record your selected multiple-choice options below, and grade your performance.
            </p>

            <div className="space-y-4">
              {Array.from({ length: questionCount }).map((_, idx) => {
                const qNum = idx + 1;
                const selected = selectedAnswers[qNum] || "";

                return (
                  <div
                    key={qNum}
                    className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <span className="text-sm font-medium text-slate-700">Question {qNum}</span>
                    <div className="flex items-center gap-1.5">
                      {["A", "B", "C", "D"].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => handleSelectOption(qNum, opt)}
                          className={`w-9 h-9 text-xs font-semibold rounded-md border transition-all ${
                            selected === opt
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                          disabled={isGraded}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
            {!isGraded ? (
              <button
                onClick={handleGrade}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                disabled={Object.keys(selectedAnswers).length === 0}
              >
                <CheckCircle className="w-4 h-4" />
                <span>Grade Assessment & Reveal Keys</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="flex-1 py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
                >
                  Clear Sheet
                </button>
                <button
                  onClick={() => setShowAnswerKey(!showAnswerKey)}
                  className="py-2 px-4 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                >
                  {showAnswerKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{showAnswerKey ? "Hide Key" : "Show Key"}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Answer Key Explainer Panel */}
        {showAnswerKey && (
          <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-5 shadow-sm">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-semibold text-emerald-800 uppercase tracking-wider font-display">
                  Answers & Pedagogy Explanations
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Scroll to the very bottom of the Left Questions Panel to view the full model explanations, learning paths, and scoring breakdown formulated by EduScholar Pro.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
