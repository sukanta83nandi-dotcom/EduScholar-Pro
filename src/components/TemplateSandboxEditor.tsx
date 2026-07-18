import { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import { 
  Folder,
  FolderOpen,
  File,
  FileText,
  FileCode,
  FileJson,
  Code2,
  Cpu,
  ChevronDown,
  ChevronRight,
  Copy, 
  Check, 
  Download, 
  RotateCcw, 
  Terminal, 
  Code,
  X,
  Sparkles,
  Search
} from "lucide-react";

interface TemplateSandboxEditorProps {
  markdown: string;
  onUpdate: (updatedState: Record<string, string>) => void;
  savedState?: Record<string, string>;
}

interface SandboxFile {
  name: string;
  path: string;
  language: string;
  originalContent: string;
  content: string;
}

interface TreeNode {
  name: string;
  path: string;
  type: "folder" | "file";
  children?: TreeNode[];
  fileIndex?: number;
}

// Extract file name from code block comments
function extractFileName(firstLines: string[], defaultName: string): string {
  for (const line of firstLines) {
    const trimmed = line.trim();
    // Match common comment patterns specifying a file path or name
    // Examples: // main.go, # config.json, /* api.py */, <!-- index.html -->
    const match = trimmed.match(/^(?:\/\/|#|\/\*|<!--)\s*([\w\.\-\/]+)\s*(?:\*\/|-->)?$/);
    if (match && match[1] && match[1].includes(".")) {
      return match[1];
    }
  }
  return defaultName;
}

export default function TemplateSandboxEditor({
  markdown,
  onUpdate,
  savedState = {},
}: TemplateSandboxEditorProps) {
  const [files, setFiles] = useState<SandboxFile[]>([]);
  const [activeFileIndex, setActiveFileIndex] = useState<number>(0);
  const [openTabs, setOpenTabs] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("preview");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  
  // Refs for textarea scroll synchronization with line numbers and overlay pre
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  // Map languages to extensions
  function getFileExtension(lang: string): string {
    const map: Record<string, string> = {
      go: "go",
      golang: "go",
      rust: "rs",
      rs: "rs",
      python: "py",
      py: "py",
      javascript: "js",
      js: "js",
      typescript: "ts",
      ts: "ts",
      json: "json",
      markdown: "md",
      md: "md",
      bash: "sh",
      sh: "sh",
      sql: "sql",
      html: "html",
      css: "css"
    };
    return map[lang.toLowerCase()] || "txt";
  }

  // Smart hierarchical path mapping based on standard enterprise structures
  function getHierarchicalPath(fileName: string, lang: string, idx: number): string {
    if (fileName.includes("/")) {
      return fileName;
    }
    
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    
    if (fileName.toLowerCase() === "readme.md") {
      return "README.md";
    }
    
    if (ext === "go" || ext === "golang") {
      if (idx === 1) return `cmd/main.go`;
      if (idx === 2) return `internal/engine.go`;
      return `pkg/utils_${idx}.go`;
    } else if (ext === "py" || ext === "python") {
      if (idx === 1) return `src/main.py`;
      if (idx === 2) return `internal/model.py`;
      return `pkg/utils_${idx}.py`;
    } else if (ext === "rs" || ext === "rust") {
      if (idx === 1) return `src/main.rs`;
      if (idx === 2) return `internal/lib.rs`;
      return `pkg/utils_${idx}.rs`;
    } else if (ext === "json") {
      return `config/${fileName}`;
    } else if (ext === "md" || ext === "markdown") {
      return `docs/${fileName}`;
    } else if (ext === "sh") {
      return `scripts/${fileName}`;
    }
    
    return `src/${fileName}`;
  }

  // Parse markdown code blocks into individual sandbox file tabs
  useEffect(() => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parsedFiles: SandboxFile[] = [];
    let match;
    let index = 1;

    // Add README.md at the very top to contain the original strategic markdown documentation
    parsedFiles.push({
      name: "README.md",
      path: "README.md",
      language: "markdown",
      originalContent: markdown,
      content: savedState["README.md"] || markdown,
    });

    while ((match = codeBlockRegex.exec(markdown)) !== null) {
      const language = match[1] || "txt";
      const rawContent = match[2];
      
      const sampleLines = rawContent.split("\n").slice(0, 3);
      const defaultName = `template_file_${index}.${getFileExtension(language)}`;
      const fileName = extractFileName(sampleLines, defaultName);
      const path = getHierarchicalPath(fileName, language, index);

      const content = savedState[path] !== undefined ? savedState[path] : rawContent;

      parsedFiles.push({
        name: fileName,
        path,
        language,
        originalContent: rawContent,
        content,
      });

      index++;
    }

    setFiles(parsedFiles);
    setActiveFileIndex(0);
    setOpenTabs(parsedFiles.map((_, i) => i));
    setPreviewMode("preview"); // Default README to Preview Mode
  }, [markdown]);

  const activeFile = files[activeFileIndex];

  // Auto-switch mode for Markdown files
  useEffect(() => {
    if (activeFile) {
      const ext = activeFile.path.split(".").pop()?.toLowerCase() || "";
      if (ext === "md" || ext === "markdown") {
        setPreviewMode("preview");
      } else {
        setPreviewMode("edit");
      }
    }
  }, [activeFileIndex]);

  // Build the hierarchical virtual directory tree
  const buildFileTree = (filesList: SandboxFile[]): TreeNode => {
    const root: TreeNode = { name: "Root", path: "", type: "folder", children: [] };

    filesList.forEach((file, index) => {
      const parts = file.path.split("/");
      let current = root;

      parts.forEach((part, partIdx) => {
        const isLast = partIdx === parts.length - 1;
        const currentPath = parts.slice(0, partIdx + 1).join("/");

        if (isLast) {
          if (!current.children) current.children = [];
          current.children.push({
            name: part,
            path: currentPath,
            type: "file",
            fileIndex: index,
          });
        } else {
          if (!current.children) current.children = [];
          let folderNode = current.children.find((child) => child.name === part && child.type === "folder");
          if (!folderNode) {
            folderNode = {
              name: part,
              path: currentPath,
              type: "folder",
              children: [],
            };
            current.children.push(folderNode);
          }
          current = folderNode;
        }
      });
    });

    // Recursively sort folders to top, files to bottom
    const sortTree = (node: TreeNode) => {
      if (node.children) {
        node.children.sort((a, b) => {
          if (a.type !== b.type) {
            return a.type === "folder" ? -1 : 1;
          }
          return a.name.localeCompare(b.name);
        });
        node.children.forEach(sortTree);
      }
    };
    sortTree(root);

    return root;
  };

  const fileTree = buildFileTree(files);

  // Handle file click in directory explorer
  const handleSelectFile = (index: number) => {
    setActiveFileIndex(index);
    if (!openTabs.includes(index)) {
      setOpenTabs((prev) => [...prev, index]);
    }
  };

  // Close file tab
  const handleCloseTab = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const nextTabs = openTabs.filter((t) => t !== index);
    setOpenTabs(nextTabs);

    if (activeFileIndex === index) {
      if (nextTabs.length > 0) {
        setActiveFileIndex(nextTabs[nextTabs.length - 1]);
      } else {
        setActiveFileIndex(-1);
      }
    }
  };

  // Handle live editing updates
  const handleContentChange = (newVal: string) => {
    if (!activeFile) return;

    const updatedFiles = [...files];
    updatedFiles[activeFileIndex] = {
      ...activeFile,
      content: newVal,
    };
    setFiles(updatedFiles);

    const updatedState: Record<string, string> = {};
    updatedFiles.forEach((file) => {
      updatedState[file.path] = file.content;
    });
    onUpdate(updatedState);
  };

  // Synchronize scrollbars between textarea, overlay pre, and line numbers column
  const handleScroll = () => {
    if (textareaRef.current && preRef.current && lineNumbersRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  // Copy code to clipboard
  const handleCopyCode = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code", err);
    }
  };

  // Download single file
  const handleDownloadFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", activeFile.path.replace(/\//g, "_"));
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Revert file to pristine template
  const handleResetFile = () => {
    if (!activeFile) return;
    if (confirm(`Revert "${activeFile.name}" back to the AI-generated pristine template?`)) {
      handleContentChange(activeFile.originalContent);
    }
  };

  // Sequential downloads for exporting all workspace files
  const handleDownloadAll = () => {
    files.forEach((file) => {
      const blob = new Blob([file.content], { type: "text/plain;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", file.path.replace(/\//g, "_"));
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  // Robust client-side Regex tokenizer syntax highlighting
  const highlightCode = (code: string, lang: string): string => {
    if (!code) return "";
    
    // Escape HTML characters to prevent XSS and breaking rendering
    let escaped = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const l = lang.toLowerCase();
    
    if (l === "go" || l === "golang") {
      escaped = escaped.replace(
        /\b(package|import|func|var|const|return|if|else|for|range|go|chan|select|case|default|switch|type|struct|interface)\b/g,
        '<span class="text-pink-500 font-semibold">$1</span>'
      );
      escaped = escaped.replace(
        /\b(string|int|bool|error|map|float64|float32|int64|int32|byte|rune|uint64|uint32)\b/g,
        '<span class="text-sky-400 font-medium">$1</span>'
      );
      escaped = escaped.replace(
        /\b(\w+)(?=\()/g,
        '<span class="text-purple-400">$1</span>'
      );
      escaped = escaped.replace(
        /(".*?"|`.*?`)/g,
        '<span class="text-emerald-400">$1</span>'
      );
      escaped = escaped.replace(
        /(\/\/.*$)/gm,
        '<span class="text-slate-500 italic">$1</span>'
      );
    } else if (l === "json") {
      escaped = escaped.replace(
        /(".*?"|'.*?')(?=\s*:)/g,
        '<span class="text-pink-500 font-semibold">$1</span>'
      );
      escaped = escaped.replace(
        /:\s*(".*?"|'.*?')/g,
        ': <span class="text-emerald-400">$1</span>'
      );
      escaped = escaped.replace(
        /\b(true|false|null|\d+(?:\.\d+)?)\b/g,
        '<span class="text-amber-500 font-medium">$1</span>'
      );
    } else if (l === "py" || l === "python") {
      escaped = escaped.replace(
        /\b(def|class|return|import|from|as|if|elif|else|while|for|in|try|except|raise|and|or|not|is)\b/g,
        '<span class="text-pink-500 font-semibold">$1</span>'
      );
      escaped = escaped.replace(
        /\b(print|len|range|str|int|float|dict|list|set|tuple)\b/g,
        '<span class="text-sky-400 font-medium">$1</span>'
      );
      escaped = escaped.replace(
        /\b(\w+)(?=\()/g,
        '<span class="text-purple-400">$1</span>'
      );
      escaped = escaped.replace(
        /(""".*?"""|'''.*?'''|".*?"|'.*?')/gs,
        '<span class="text-emerald-400">$1</span>'
      );
      escaped = escaped.replace(
        /(#.*$)/gm,
        '<span class="text-slate-500 italic">$1</span>'
      );
    } else if (l === "md" || l === "markdown") {
      escaped = escaped.replace(
        /^(#+\s+.*)$/gm,
        '<span class="text-sky-400 font-bold">$1</span>'
      );
      escaped = escaped.replace(
        /^(\s*[-*+]\s+)/gm,
        '<span class="text-pink-400 font-bold">$1</span>'
      );
      escaped = escaped.replace(
        /(`.*?`)/g,
        '<span class="text-amber-400 font-mono bg-slate-800/60 px-1 rounded">$1</span>'
      );
    } else {
      escaped = escaped.replace(
        /(".*?"|'.*?')/g,
        '<span class="text-emerald-400">$1</span>'
      );
      escaped = escaped.replace(
        /(\/\/.*$|#.*$)/gm,
        '<span class="text-slate-500 italic">$1</span>'
      );
    }

    return escaped;
  };

  const renderTreeNodes = (nodes: TreeNode[], depth: number = 0) => {
    return nodes.map((node) => {
      const isFolder = node.type === "folder";
      const isExpanded = expandedFolders[node.path] !== false; // default to true
      const isActiveFile = !isFolder && node.fileIndex === activeFileIndex;

      let IconComp = FileText;
      if (isFolder) {
        IconComp = isExpanded ? FolderOpen : Folder;
      } else {
        const ext = node.name.split(".").pop()?.toLowerCase() || "";
        if (ext === "go") IconComp = FileCode;
        else if (ext === "json") IconComp = FileJson;
        else if (ext === "md") IconComp = FileText;
        else if (ext === "py") IconComp = Code2;
        else if (ext === "rs") IconComp = Cpu;
        else IconComp = File;
      }

      return (
        <div key={node.path} className="select-none">
          <button
            onClick={() => {
              if (isFolder) {
                setExpandedFolders((prev) => ({
                  ...prev,
                  [node.path]: !isExpanded,
                }));
              } else if (node.fileIndex !== undefined) {
                handleSelectFile(node.fileIndex);
              }
            }}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            className={`w-full flex items-center gap-2 py-1.5 rounded-lg text-left text-xs font-mono transition-all ${
              isFolder
                ? "text-slate-400 hover:text-slate-200 hover:bg-[#1e293b]/30"
                : isActiveFile
                ? "bg-[#1e293b] text-sky-400 font-semibold border-l-2 border-sky-500"
                : "text-slate-300 hover:text-white hover:bg-[#1e293b]/20"
            }`}
          >
            {isFolder ? (
              isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              )
            ) : (
              <span className="w-3.5 shrink-0" />
            )}
            <IconComp
              className={`w-3.5 h-3.5 shrink-0 ${
                isFolder
                  ? "text-amber-400"
                  : isActiveFile
                  ? "text-sky-400"
                  : "text-slate-400"
              }`}
            />
            <span className="truncate">{node.name}</span>
          </button>

          {isFolder && isExpanded && node.children && (
            <div className="mt-0.5">
              {renderTreeNodes(node.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  const lineCount = activeFile ? activeFile.content.split("\n").length : 1;
  const wordCount = activeFile ? activeFile.content.trim().split(/\s+/).filter(Boolean).length : 0;
  const byteSize = activeFile ? new Blob([activeFile.content]).size : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6 h-[650px]" id="templates_sandbox_split_pane">
      
      {/* 1. LEFT PANEL: Enterprise Project Explorer (30% column span) */}
      <div className="lg:col-span-3 bg-[#090d16] border border-[#1e293b] rounded-2xl flex flex-col h-full shadow-lg overflow-hidden">
        
        {/* Explorer Header */}
        <div className="bg-[#0f172a] border-b border-[#1e293b] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span className="text-xs font-bold font-display uppercase tracking-wider text-slate-300">
              Workspace Files
            </span>
          </div>
          <span className="text-[10px] bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded-full font-mono border border-indigo-900">
            {files.length} items
          </span>
        </div>

        {/* Directory Structure Tree Area */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin bg-[#070a10]">
          {renderTreeNodes(fileTree.children || [])}
        </div>

        {/* Direct Download Footprint Action */}
        <div className="bg-[#0f172a] border-t border-[#1e293b] p-3">
          <button
            onClick={handleDownloadAll}
            className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer font-sans"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download All Files</span>
          </button>
        </div>
      </div>

      {/* 2. RIGHT PANEL: Multi-Tab IDE Editor (70% column span) */}
      <div className="lg:col-span-7 bg-[#0b0f19] border border-[#1e293b] rounded-2xl flex flex-col h-full shadow-lg overflow-hidden relative text-slate-300">
        
        {/* Editor Terminal Window Framing Titlebar */}
        <div className="bg-[#0f172a] border-b border-[#1e293b] px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 pr-2.5 border-r border-[#1e293b]">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748b] uppercase tracking-wider font-mono">
              <Terminal className="w-3.5 h-3.5" />
              <span className="truncate max-w-[150px] sm:max-w-none">
                {activeFile ? `src/${activeFile.path}` : "Workspace IDE Sandbox"}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            {activeFile && (activeFile.path.endsWith(".md") || activeFile.path.endsWith(".markdown")) && (
              <div className="flex items-center bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60 mr-1.5">
                <button
                  onClick={() => setPreviewMode("preview")}
                  className={`px-2 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                    previewMode === "preview"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Preview
                </button>
                <button
                  onClick={() => setPreviewMode("edit")}
                  className={`px-2 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                    previewMode === "edit"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Raw MD
                </button>
              </div>
            )}
            
            <button
              onClick={() => setShowSearch(!showSearch)}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-200 transition-colors cursor-pointer ${showSearch ? "bg-slate-800 text-white" : ""}`}
              title="Search active content"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetFile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              title="Reset file back to pristine template"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Multi-Tab Tabbar Area across the top of the editor */}
        <div className="bg-[#090d16] border-b border-[#1e293b] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none min-h-[40px]">
          {openTabs.map((fileIdx) => {
            const file = files[fileIdx];
            if (!file) return null;
            const isActive = fileIdx === activeFileIndex;

            let TabIcon = FileText;
            const ext = file.path.split(".").pop()?.toLowerCase() || "";
            if (ext === "go") TabIcon = FileCode;
            else if (ext === "json") TabIcon = FileJson;
            else if (ext === "py") TabIcon = Code2;
            else if (ext === "rs") TabIcon = Cpu;

            return (
              <div
                key={file.path}
                onClick={() => setActiveFileIndex(fileIdx)}
                className={`flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer border shrink-0 ${
                  isActive
                    ? "bg-[#0f172a] text-[#f8fafc] border-[#38bdf8]/30 shadow-md"
                    : "bg-transparent text-slate-400 border-transparent hover:text-slate-300 hover:bg-slate-800/30"
                }`}
              >
                <TabIcon className={`w-3.5 h-3.5 ${isActive ? "text-[#38bdf8]" : "text-slate-500"}`} />
                <span>{file.name}</span>
                <button
                  type="button"
                  onClick={(e) => handleCloseTab(e, fileIdx)}
                  className="p-0.5 rounded-md hover:bg-slate-800 hover:text-red-400 transition-colors ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            );
          })}
          {openTabs.length === 0 && (
            <span className="text-[11px] text-slate-500 font-mono italic px-2">No files open in editor</span>
          )}
        </div>

        {/* Inline Search Bar Overlay */}
        {showSearch && (
          <div className="bg-[#0f172a] border-b border-[#1e293b] px-4 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Find in active file..."
                className="bg-transparent border-none text-xs text-slate-200 placeholder-slate-500 focus:outline-none w-full font-mono"
              />
            </div>
            {searchTerm && activeFile && (
              <span className="text-[10px] font-mono text-slate-500">
                {activeFile.content.toLowerCase().split(searchTerm.toLowerCase()).length - 1} matches
              </span>
            )}
          </div>
        )}

        {/* Main Workspace Frame */}
        {activeFile && activeFileIndex !== -1 ? (
          previewMode === "preview" && (activeFile.path.endsWith(".md") || activeFile.path.endsWith(".markdown")) ? (
            /* Beautifully rendered strategic documentation mode */
            <div className="flex-1 bg-white text-slate-800 p-6 overflow-y-auto scrollbar-thin select-text">
              <div className="markdown-body text-sm leading-relaxed max-w-4xl mx-auto">
                <Markdown>{activeFile.content}</Markdown>
              </div>
            </div>
          ) : (
            /* Interactive Sandbox Code Editor Workspace with overlay syntax highlighting */
            <div className="flex-1 flex overflow-hidden bg-[#070b12] relative font-mono text-sm leading-relaxed">
              
              {/* Siderail Line Numbers Tracker (scroll-sync) */}
              <div
                ref={lineNumbersRef}
                className="w-12 bg-[#090d16] text-[#334155] border-r border-[#1e293b]/60 py-4 select-none text-right pr-3 overflow-hidden text-xs"
              >
                {Array.from({ length: lineCount }).map((_, i) => (
                  <div key={i} className="h-5">
                    {i + 1}
                  </div>
                ))}
              </div>

              {/* The Editor Screen Wrapping Textarea + Highlighter pre */}
              <div className="flex-1 h-full w-full relative">
                {/* 1. Transparent interactive text input */}
                <textarea
                  ref={textareaRef}
                  value={activeFile.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  onScroll={handleScroll}
                  spellCheck="false"
                  className="absolute inset-0 bg-transparent text-transparent caret-white py-4 px-4 resize-none focus:outline-none select-text overflow-auto whitespace-pre h-full w-full font-mono text-xs focus:ring-0 leading-5 scrollbar-thin z-10"
                  style={{ tabSize: 4 }}
                  placeholder="// Write or modify academic system code here..."
                />

                {/* 2. Highlighted display code block aligned perfectly under textarea */}
                <pre
                  ref={preRef}
                  className="absolute inset-0 bg-transparent text-slate-300 py-4 px-4 pointer-events-none select-none overflow-hidden whitespace-pre h-full w-full font-mono text-xs leading-5 z-0"
                >
                  <code
                    dangerouslySetInnerHTML={{
                      __html: highlightCode(activeFile.content, activeFile.language),
                    }}
                  />
                </pre>
              </div>

              {/* Search Match Ambient Highlight Status Panel */}
              {searchTerm && activeFile.content.toLowerCase().includes(searchTerm.toLowerCase()) && (
                <div className="absolute right-4 bottom-4 bg-[#38bdf8]/10 border border-[#38bdf8]/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-[10px] text-[#38bdf8] select-none font-sans font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  <span>Search matches active</span>
                </div>
              )}
            </div>
          )
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 font-mono text-xs gap-3 bg-[#070b12]">
            <Terminal className="w-8 h-8 text-slate-600 animate-pulse" />
            <span>Select a file from the explorer directory tree to begin editing.</span>
          </div>
        )}

        {/* Editor Bottom Status Bar & Action Controls */}
        <div className="bg-[#0f172a] border-t border-[#1e293b] px-4 py-2.5 flex items-center justify-between text-xs font-mono text-slate-400 select-none">
          <div className="flex items-center gap-4">
            <span>Lines: <span className="text-[#38bdf8]">{lineCount}</span></span>
            <span className="hidden sm:inline">Words: <span className="text-slate-300">{wordCount}</span></span>
            <span>Size: <span className="text-slate-300">{(byteSize / 1024).toFixed(2)} KB</span></span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg transition-all cursor-pointer text-[11px] font-semibold text-slate-300"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400 font-sans">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy File</span>
                </>
              )}
            </button>
            <button
              onClick={handleDownloadFile}
              className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg transition-all cursor-pointer text-[11px] font-semibold text-slate-300"
            >
              <Download className="w-3 h-3" />
              <span>Download</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
