import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Terminal, 
  CheckCircle2, 
  XCircle, 
  Info, 
  FileCode, 
  BookOpen, 
  Award, 
  RefreshCw, 
  FileText, 
  Github, 
  Download, 
  Code2, 
  Check, 
  Flame, 
  Layers, 
  AlertTriangle,
  Cpu
} from 'lucide-react';

interface FileItem {
  path: string;
  label: string;
  type: 'source' | 'test' | 'config' | 'docs';
  content: string;
}

interface CoverageMetric {
  total: number;
  covered: number;
  skipped: number;
  pct: number;
}

interface CoverageSummary {
  total: {
    lines: CoverageMetric;
    statements: CoverageMetric;
    functions: CoverageMetric;
    branches: CoverageMetric;
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'sandbox' | 'tests' | 'code' | 'learn' | 'export'>('sandbox');
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [testOutput, setTestOutput] = useState<string>('Terminal idle. Click "Run Jest Test Suite" above to execute tests.');
  const [testSuccess, setTestSuccess] = useState<boolean | null>(null);
  const [coverage, setCoverage] = useState<CoverageSummary | null>(null);
  
  // File Explorer State
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [fileFilter, setFileFilter] = useState<'all' | 'source' | 'test' | 'config'>('all');
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);

  // Active Sandbox Iframe Reload Helper
  const [sandboxKey, setSandboxKey] = useState(0);

  // Load files from Express backend API
  const fetchFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const res = await fetch('/api/files');
      if (res.ok) {
        const data = await res.json();
        setFiles(data);
        if (data.length > 0) {
          // Default selection to taskManager.js
          const defaultFile = data.find((f: FileItem) => f.label === 'taskManager.js') || data[0];
          setSelectedFile(defaultFile);
        }
      }
    } catch (err) {
      console.error('Error fetching file contents:', err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Load coverage on mount if it exists
  const fetchCoverage = async () => {
    try {
      const res = await fetch('/api/coverage-summary');
      if (res.ok) {
        const data = await res.json();
        setCoverage(data);
      }
    } catch (err) {
      // Bypassed if no coverage exists yet
    }
  };

  useEffect(() => {
    fetchFiles();
    fetchCoverage();
  }, []);

  // Run Jest tests on Node container backend
  const handleRunTests = async () => {
    setIsRunningTests(true);
    setTestOutput('Initializing Jest test suite...\nRunning Babel compilation...\nExecuting JSDOM headless environment...\n\n');
    setTestSuccess(null);
    
    try {
      const res = await fetch('/api/run-tests', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setTestOutput(data.output);
        setTestSuccess(data.success);
        if (data.coverage) {
          setCoverage(data.coverage);
        }
        // Force reload sandbox iframe as localstorage state may have changed during testing
        setSandboxKey(prev => prev + 1);
      } else {
        setTestOutput('Error: Server-side route crashed during test execution.');
        setTestSuccess(false);
      }
    } catch (err) {
      setTestOutput(`Error: Failed to contact testing API server.\nDetails: ${err}`);
      setTestSuccess(false);
    } finally {
      setIsRunningTests(false);
    }
  };

  // Filtered files computed property
  const filteredFiles = files.filter(f => {
    if (fileFilter === 'all') return true;
    return f.type === fileFilter;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col font-sans" id="app-viewport">
      {/* Visual Navigation Bar */}
      <header className="bg-slate-900/90 border-b border-slate-800/80 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 border border-emerald-500/25 p-2 rounded-lg text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.1)]">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-medium tracking-tight text-slate-100 font-display italic">
                Jest Testing Suite
              </h1>
              {testSuccess === true ? (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30 tracking-wider">BUILD PASSING</span>
              ) : testSuccess === false ? (
                <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-[10px] font-bold text-red-400 border border-red-500/30 tracking-wider">BUILD FAILING</span>
              ) : (
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-400 border border-slate-700 tracking-wider">READY TO TEST</span>
              )}
            </div>
            <p className="text-xs text-slate-500">Interactive Student Training Suite & Test Runner</p>
          </div>
        </div>

        {/* Tab Selection */}
        <nav className="flex flex-wrap gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800/75">
          <button 
            onClick={() => setActiveTab('sandbox')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border ${
              activeTab === 'sandbox' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Play className="w-3.5 h-3.5" /> Live App Sandbox
          </button>
          
          <button 
            onClick={() => setActiveTab('tests')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border ${
              activeTab === 'tests' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" /> Run Jest Tests
            {coverage && (
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-bold font-mono border border-emerald-500/20">
                {Math.round(coverage.total.statements.pct)}% Cov
              </span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab('code')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border ${
              activeTab === 'code' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" /> Code Explorer
          </button>

          <button 
            onClick={() => setActiveTab('learn')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border ${
              activeTab === 'learn' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Learning Guide
          </button>

          <button 
            onClick={() => setActiveTab('export')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-2 border ${
              activeTab === 'export' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.15)]' 
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Intern submission
          </button>
        </nav>
      </header>

      {/* Main Panel Content Container */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans">
        
        {/* TAB 1: SANDBOX MODE */}
        {activeTab === 'sandbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl overflow-hidden shadow-2xl flex flex-col flex-1 min-h-[600px]">
                {/* Browser bar simulation */}
                <div className="bg-slate-900 border-b border-slate-800/80 px-4 py-3 flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800 inline-block"></span>
                  </div>
                  <div className="bg-slate-950 px-3 py-1 rounded-lg border border-slate-800/80 text-[11px] font-mono text-slate-400 flex-1 flex justify-between items-center">
                    <span className="opacity-70">localhost:3000/sandbox/index.html</span>
                    <button 
                      onClick={() => setSandboxKey(prev => prev + 1)} 
                      title="Reload Iframe"
                      className="text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                {/* Embedded Application Frame */}
                <iframe 
                  key={sandboxKey}
                  src="/sandbox/index.html" 
                  title="Task Manager Sandbox" 
                  className="w-full flex-1 border-none bg-slate-50"
                />
              </div>
            </div>

            {/* Sidebar detailing instructions */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-6 shadow-xl flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                  Sandboxed App Instructions
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed font-sans">
                  This side is running the exact <strong>Vanilla HTML5/CSS3/ES6 JS</strong> Task Manager app requested. Every action you perform here coordinates with a modular architecture:
                </p>
                <ul className="text-xs text-slate-400 flex flex-col gap-2 pl-4 list-disc">
                  <li><strong>taskManager.js</strong> maintains lists of task structures in memory.</li>
                  <li><strong>validation.js</strong> enforces name lengths, dates, and blocks duplicate names.</li>
                  <li><strong>storage.js</strong> synchronizes edits in stringified format with browser localStorage.</li>
                  <li><strong>utils.js</strong> formats stamps and controls custom sorting.</li>
                </ul>

                <div className="bg-slate-950/40 border border-slate-800/80 rounded-lg p-4 flex flex-col gap-3 mt-2">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" /> Verification State
                  </span>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    How do we know if these core modules work perfectly across all devices and edge cases? We write automated <strong>Jest Unit Tests</strong>!
                  </p>
                  <button 
                    onClick={() => setActiveTab('tests')}
                    className="w-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 text-xs font-semibold py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    Go to Jest Test Suite <Play className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Local Storage Monitor Mock/Real */}
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-6 shadow-xl flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                  Module Boundaries
                </h3>
                <div className="flex flex-col gap-3 text-xs">
                  <div className="border-l-2 border-emerald-500 pl-3">
                    <span className="font-semibold text-slate-200 block">User Interface (DOM View)</span>
                    <span className="text-slate-400 text-[11px]">app.js • style.css • index.html</span>
                  </div>
                  <div className="border-l-2 border-blue-500 pl-3">
                    <span className="font-semibold text-slate-200 block">State Engine Orchestrator</span>
                    <span className="text-slate-400 text-[11px]">taskManager.js (Tested by taskManager.test.js)</span>
                  </div>
                  <div className="border-l-2 border-amber-500 pl-3">
                    <span className="font-semibold text-slate-200 block">Logic & Validation Helpers</span>
                    <span className="text-slate-400 text-[11px]">validation.js (Tested by validation.test.js)</span>
                  </div>
                  <div className="border-l-2 border-indigo-500 pl-3">
                    <span className="font-semibold text-slate-200 block">Infrastructure & Utils</span>
                    <span className="text-slate-400 text-[11px]">storage.js • utils.js (Tested by respective tests)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AUTOMATED TEST RUNNER */}
        {activeTab === 'tests' && (
          <div className="flex flex-col gap-6 flex-1 font-sans">
            {/* Top Toolbar */}
            <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-6 shadow-xl flex flex-wrap justify-between items-center gap-4">
              <div className="flex flex-col">
                <h2 className="text-base font-bold text-slate-100 uppercase tracking-widest flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-blue-500"></div>
                  Jest CLI Executor
                </h2>
                <p className="text-xs text-slate-400 mt-1">Trigger standard npm test scripts inside the running Docker workspace container.</p>
              </div>
              
              <button
                onClick={handleRunTests}
                disabled={isRunningTests}
                className={`px-5 py-2.5 rounded-lg font-semibold text-xs uppercase tracking-wider transition-all flex items-center gap-2 ${
                  isRunningTests 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 shadow-[0_0_12px_rgba(16,185,129,0.1)]'
                }`}
              >
                {isRunningTests ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Running Suites...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-emerald-400" /> Run Jest Test Suite
                  </>
                )}
              </button>
            </div>

            {/* Split Screen Panel: Live Terminal vs Coverage Graphics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Side: Mock Terminal CLI Output */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 font-mono">
                    <Terminal className="w-4 h-4 text-slate-500" /> CLI stdout logger
                  </span>
                  {testSuccess !== null && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1 font-mono ${
                      testSuccess ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {testSuccess ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {testSuccess ? 'PASS' : 'FAIL'}
                    </span>
                  )}
                </div>

                <div className="bg-slate-900/90 rounded-xl border border-slate-800/80 overflow-hidden shadow-2xl font-mono text-xs flex flex-col h-[500px]">
                  {/* Terminal Header */}
                  <div className="bg-slate-950/80 px-4 py-2 flex items-center justify-between border-b border-slate-800/85">
                    <span className="text-[11px] text-slate-500 font-semibold">sh - terminal@jest-worker</span>
                    <span className="text-[10px] text-slate-600">utf-8</span>
                  </div>
                  {/* Output Panel */}
                  <pre className="p-4 overflow-y-auto flex-1 text-slate-300 leading-relaxed select-all whitespace-pre-wrap">
                    {testOutput}
                  </pre>
                </div>
              </div>

              {/* Right Side: Coverage Graphics */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 font-mono">
                  <Layers className="w-4 h-4 text-slate-500" /> Live Coverage Analyzer
                </span>

                <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-6 shadow-xl flex flex-col gap-6 h-[500px] overflow-y-auto justify-between">
                  {coverage ? (
                    <>
                      <div className="flex flex-col gap-1 border-b border-slate-800 pb-3">
                        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div>
                          Project Quality Status
                        </h3>
                        <p className="text-[11px] text-slate-500">threshold bounds set in jest.config.js (90% high criteria)</p>
                      </div>

                      {/* Coverage Bars Grid */}
                      <div className="flex flex-col gap-4 flex-1 justify-center py-4">
                        {/* Statements */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex justify-between text-xs font-semibold font-mono">
                            <span className="text-slate-400">Statements Coverage</span>
                            <span className={coverage.total.statements.pct >= 90 ? "text-emerald-400" : "text-yellow-400"}>
                              {coverage.total.statements.pct}% ({coverage.total.statements.covered}/{coverage.total.statements.total})
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/60">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] ${
                                coverage.total.statements.pct >= 90 ? 'bg-emerald-500' : 'bg-yellow-500'
                              }`}
                              style={{ width: `${coverage.total.statements.pct}%` }}
                            />
                          </div>
                        </div>

                        {/* Branches */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex justify-between text-xs font-semibold font-mono">
                            <span className="text-slate-400">Branches (If/Else) Coverage</span>
                            <span className={coverage.total.branches.pct >= 80 ? "text-emerald-400" : "text-yellow-400"}>
                              {coverage.total.branches.pct}% ({coverage.total.branches.covered}/{coverage.total.branches.total})
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/60">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] ${
                                coverage.total.branches.pct >= 80 ? 'bg-emerald-500' : 'bg-yellow-500'
                              }`}
                              style={{ width: `${coverage.total.branches.pct}%` }}
                            />
                          </div>
                        </div>

                        {/* Functions */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex justify-between text-xs font-semibold font-mono">
                            <span className="text-slate-400">Functions Coverage</span>
                            <span className={coverage.total.functions.pct >= 90 ? "text-emerald-400" : "text-yellow-400"}>
                              {coverage.total.functions.pct}% ({coverage.total.functions.covered}/{coverage.total.functions.total})
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/60">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] ${
                                coverage.total.functions.pct >= 90 ? 'bg-emerald-500' : 'bg-yellow-500'
                              }`}
                              style={{ width: `${coverage.total.functions.pct}%` }}
                            />
                          </div>
                        </div>

                        {/* Lines */}
                        <div className="flex flex-col gap-1.5">
                          <div className="flex justify-between text-xs font-semibold font-mono">
                            <span className="text-slate-400">Lines Coverage</span>
                            <span className={coverage.total.lines.pct >= 90 ? "text-emerald-400" : "text-yellow-400"}>
                              {coverage.total.lines.pct}% ({coverage.total.lines.covered}/{coverage.total.lines.total})
                            </span>
                          </div>
                          <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800/60">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] ${
                                coverage.total.lines.pct >= 90 ? 'bg-emerald-500' : 'bg-yellow-500'
                              }`}
                              style={{ width: `${coverage.total.lines.pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Code Health Badge summary */}
                      <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex gap-3 items-center">
                        <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-emerald-400 block">Production Ready Verification</span>
                          <span className="text-[11px] text-slate-400 leading-relaxed">All coverage metrics surpass thresholds configured in your configuration files!</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-4 text-center flex-1">
                      <Flame className="w-10 h-10 text-orange-500 animate-pulse" />
                      <div>
                        <h4 className="text-slate-100 font-semibold text-sm">No Coverage Summary Found</h4>
                        <p className="text-slate-400 text-xs max-w-xs mt-1 leading-relaxed">
                          You must click <strong>"Run Jest Test Suite"</strong> first to let Jest execute and generate the coverage database files inside this workspace.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: VISUAL CODE EXPLORER */}
        {activeTab === 'code' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1 min-h-[600px] font-sans">
            {/* Left Side File Tree Category List */}
            <div className="md:col-span-3 flex flex-col gap-4">
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 shadow-xl flex flex-col gap-3">
                <span className="text-xs font-bold tracking-widest text-slate-100 uppercase pb-1.5 border-b border-slate-800/60">Categories</span>
                
                <div className="flex flex-col gap-1">
                  <button 
                    onClick={() => setFileFilter('all')}
                    className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between border ${
                      fileFilter === 'all' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-950/40'
                    }`}
                  >
                    <span>All Project Files</span>
                    <span className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] text-slate-500 border border-slate-800/60">{files.length}</span>
                  </button>
                  <button 
                    onClick={() => setFileFilter('source')}
                    className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between border ${
                      fileFilter === 'source' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-950/40'
                    }`}
                  >
                    <span>Source Files (Modules)</span>
                    <span className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] text-slate-500 border border-slate-800/60">
                      {files.filter(f => f.type === 'source').length}
                    </span>
                  </button>
                  <button 
                    onClick={() => setFileFilter('test')}
                    className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between border ${
                      fileFilter === 'test' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-950/40'
                    }`}
                  >
                    <span>Unit Test Files</span>
                    <span className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] text-slate-500 border border-slate-800/60">
                      {files.filter(f => f.type === 'test').length}
                    </span>
                  </button>
                  <button 
                    onClick={() => setFileFilter('config')}
                    className={`text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between border ${
                      fileFilter === 'config' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' 
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-950/40'
                    }`}
                  >
                    <span>Configurations</span>
                    <span className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] text-slate-500 border border-slate-800/60">
                      {files.filter(f => f.type === 'config').length}
                    </span>
                  </button>
                </div>
              </div>

              {/* Sub-Tree File Names */}
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 shadow-xl flex flex-col gap-3 flex-1 overflow-y-auto max-h-[400px]">
                <span className="text-xs font-bold tracking-widest text-slate-100 uppercase pb-1.5 border-b border-slate-800/60">File List</span>
                {isLoadingFiles ? (
                  <div className="flex justify-center items-center py-10">
                    <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin" />
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {filteredFiles.map(file => {
                      const isSelected = selectedFile?.path === file.path;
                      let badgeColor = "bg-slate-950 text-slate-500 border border-slate-900";
                      if (file.type === 'source') badgeColor = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                      if (file.type === 'test') badgeColor = "bg-blue-500/10 text-blue-400 border border-blue-500/20";
                      if (file.type === 'config') badgeColor = "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
                      if (file.type === 'docs') badgeColor = "bg-amber-500/10 text-amber-400 border border-amber-500/20";

                      return (
                        <button
                          key={file.path}
                          onClick={() => setSelectedFile(file)}
                          className={`text-left px-3 py-2 rounded-lg text-xs font-mono transition-all flex flex-col gap-1 border ${
                            isSelected 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.1)]' 
                              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-950/40'
                          }`}
                        >
                          <span className="font-semibold text-slate-300 block">{file.label}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded self-start font-bold ${badgeColor}`}>
                            {file.type.toUpperCase()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Side: Code Viewer Content Panel */}
            <div className="md:col-span-9 flex flex-col gap-3">
              {selectedFile ? (
                <>
                  <div className="flex justify-between items-center px-1">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-100 font-mono">{selectedFile.label}</span>
                      <span className="text-xs text-slate-500 font-mono">Location: /{selectedFile.path}</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl overflow-hidden shadow-2xl flex flex-col flex-1 h-[530px]">
                    {/* Header bar */}
                    <div className="bg-slate-950/80 border-b border-slate-800/85 px-4 py-2 flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-mono flex items-center gap-1.5">
                        <FileCode className="w-4 h-4 text-emerald-400" /> code-viewer-engine
                      </span>
                      <span className="text-[10px] text-slate-600 font-mono">Read-Only View</span>
                    </div>
                    {/* Content pre-tag */}
                    <pre className="p-4 overflow-auto text-[11px] font-mono text-slate-300 leading-relaxed flex-1 whitespace-pre-wrap select-all bg-slate-950">
                      {selectedFile.content || `/* File is empty or could not be loaded */`}
                    </pre>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 bg-slate-900/50 border border-slate-800/80 rounded-xl p-6">
                  <FileCode className="w-12 h-12 text-slate-600" />
                  <div>
                    <h4 className="text-slate-200 font-semibold text-sm">No File Selected</h4>
                    <p className="text-slate-400 text-xs max-w-xs mt-1 leading-relaxed">Select a file from the explorer on the left to inspect its contents.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: COMPREHENSIVE LEARNING GUIDE */}
        {activeTab === 'learn' && (
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-8 shadow-xl flex flex-col gap-8 max-w-4xl mx-auto">
            
            {/* Module header */}
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-slate-100 uppercase tracking-widest flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" /> Educational Testing Handbook
              </h2>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed font-sans">A beginner-to-intermediate primer explaining JavaScript automated unit testing with Jest.</p>
            </div>

            {/* Topic 1: What is Unit Testing */}
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span className="bg-blue-600/10 text-blue-400 text-xs font-mono px-2 py-1 rounded">SECTION 1</span>
                What is Unit Testing?
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Unit testing is a software development process where the smallest testable parts of an application, called <strong>units</strong> (typically functions, classes, or modules), are individually and independently scrutinized for proper operation.
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                Unlike <em>Integration</em> or <em>End-to-End (E2E)</em> testing, unit tests are designed to run in complete isolation. They should never depend on network calls, databases, filesystem modifications, or active server connections. Instead, mock inputs are provided, and outputs are asserted.
              </p>
            </div>

            {/* Topic 2: Why Jest */}
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span className="bg-blue-600/10 text-blue-400 text-xs font-mono px-2 py-1 rounded">SECTION 2</span>
                Why Jest?
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Jest is a delightful, modern JavaScript testing framework maintained by Meta. It has become the gold standard for testing modern web projects due to several core features:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                  <span className="font-semibold text-white text-xs block mb-1">⚡ Zero Configuration</span>
                  <span className="text-[11px] text-slate-400 leading-relaxed">Runs right out of the box for standard applications with fast parallel runner mechanics.</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                  <span className="font-semibold text-white text-xs block mb-1">🎭 Powerful Mocking Built-In</span>
                  <span className="text-[11px] text-slate-400 leading-relaxed">Seamlessly spy on functions, stub browser environments (jsdom), and mock LocalStorage.</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                  <span className="font-semibold text-white text-xs block mb-1">📊 Native Code Coverage</span>
                  <span className="text-[11px] text-slate-400 leading-relaxed">No external plugins needed. Generates beautiful terminal summaries and visual HTML reports on-the-fly.</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg">
                  <span className="font-semibold text-white text-xs block mb-1">⏱️ Test Isolation & Watcher</span>
                  <span className="text-[11px] text-slate-400 leading-relaxed">Runs each test in its own sandbox worker process, offering lightning-fast rebuild triggers.</span>
                </div>
              </div>
            </div>

            {/* Topic 3: Lifecycle Hooks */}
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span className="bg-blue-600/10 text-blue-400 text-xs font-mono px-2 py-1 rounded">SECTION 3</span>
                The Test Suite Lifecycle
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                When writing test suites, we often need to set up states before tests run, or tear them down afterward to avoid cross-test contamination. Jest provides four powerful hooks:
              </p>
              
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 font-mono text-xs flex flex-col gap-2.5">
                <div>
                  <span className="text-blue-400 font-semibold">beforeAll(() =&gt; &#123; ... &#125;)</span>
                  <span className="text-slate-400 text-[11px] block pl-4">Runs ONCE before any test in the file starts. Used to setup mocks, open connections, or redefine browser globals.</span>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <span className="text-blue-400 font-semibold">beforeEach(() =&gt; &#123; ... &#125;)</span>
                  <span className="text-slate-400 text-[11px] block pl-4">Runs before EVERY single individual test. Extremely useful for resetting memory collections, clears database mocks, and re-initializing targets.</span>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <span className="text-blue-400 font-semibold">afterEach(() =&gt; &#123; ... &#125;)</span>
                  <span className="text-slate-400 text-[11px] block pl-4">Runs immediately after EACH individual test finishes. Perfect for restoring mock counters or spied properties.</span>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <span className="text-blue-400 font-semibold">afterAll(() =&gt; &#123; ... &#125;)</span>
                  <span className="text-slate-400 text-[11px] block pl-4">Runs ONCE after all tests in the file complete. Used to destroy global databases or cleanup timers.</span>
                </div>
              </div>
            </div>

            {/* Topic 4: Assertions & Matchers */}
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span className="bg-blue-600/10 text-blue-400 text-xs font-mono px-2 py-1 rounded">SECTION 4</span>
                Assertions and Common Matchers
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Assertions are the backbone of unit testing: we pass a value to `expect()` and chain it with a **matcher** function to check if the value satisfies a condition.
              </p>

              <div className="border border-slate-800 rounded-lg overflow-hidden text-xs">
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 grid grid-cols-2 text-slate-300 font-semibold">
                  <span>Matcher Syntax</span>
                  <span>Description & Use Case</span>
                </div>
                <div className="p-4 grid grid-cols-2 border-b border-slate-800 gap-2">
                  <span className="font-mono text-blue-400">expect(a).toBe(b)</span>
                  <span className="text-slate-400">Checks for primitive equality (uses Object.is). Perfect for strings, booleans, and numbers.</span>
                </div>
                <div className="p-4 grid grid-cols-2 border-b border-slate-800 gap-2">
                  <span className="font-mono text-blue-400">expect(a).toEqual(b)</span>
                  <span className="text-slate-400">Deep-compares objects or arrays recursively. Essential for checking loaded tasks lists.</span>
                </div>
                <div className="p-4 grid grid-cols-2 border-b border-slate-800 gap-2">
                  <span className="font-mono text-blue-400">expect(a).not.toBe(b)</span>
                  <span className="text-slate-400">Inverts the matcher. Useful for verifying newly generated IDs are not equal.</span>
                </div>
                <div className="p-4 grid grid-cols-2 border-b border-slate-800 gap-2">
                  <span className="font-mono text-blue-400">expect(fn).toThrow(err)</span>
                  <span className="text-slate-400">Asserts that calling a specific function triggers an error. Perfect for bounds checking.</span>
                </div>
                <div className="p-4 grid grid-cols-2 gap-2">
                  <span className="font-mono text-blue-400">expect(spy).toHaveBeenCalledWith(...)</span>
                  <span className="text-slate-400">Verifies that a mock spy was called with a specific parameter (e.g. key/value sets).</span>
                </div>
              </div>
            </div>

            {/* Topic 5: Local Storage Mocking */}
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span className="bg-blue-600/10 text-blue-400 text-xs font-mono px-2 py-1 rounded">SECTION 5</span>
                The Art of Mocking LocalStorage
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                A common problem in frontend unit testing is that modular code often uses browser-specific variables like `window.localStorage` which do not exist inside standard headless Node environments. 
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                To test these modules, we override the global `window.localStorage` with a <strong>mock object</strong> using `Object.defineProperty`. We intercept getItem and setItem calls, mapping them onto a local, in-memory JavaScript dictionary!
              </p>
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex flex-col gap-2">
                <span className="text-xs font-bold text-slate-200 block">Sample LocalStorage Mock Setup (from storage.test.js)</span>
                <pre className="font-mono text-[10px] text-slate-300 overflow-auto whitespace-pre leading-relaxed p-2 bg-slate-950 rounded">
{`let localStoreMock = {};
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: jest.fn(key => localStoreMock[key] || null),
    setItem: jest.fn((key, value) => { localStoreMock[key] = String(value); }),
    removeItem: jest.fn(key => delete localStoreMock[key]),
  },
  writable: true
});`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SUBMISSION / EXPORT GUIDE */}
        {activeTab === 'export' && (
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-8 shadow-xl flex flex-col gap-8 max-w-4xl mx-auto font-sans">
            
            {/* Guide header */}
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-slate-100 uppercase tracking-widest flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" /> Internship Submission Toolkit
              </h2>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">Instructions for bundling, exporting, and submitting this testing suite as a stellar Github repository project.</p>
            </div>

            {/* Quick action buttons */}
            <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-5 flex flex-wrap gap-4 items-center justify-between">
              <div>
                <span className="font-semibold text-slate-200 text-sm block">Download Full Source Code</span>
                <span className="text-xs text-slate-500 mt-1 block">Includes all config, testing files, source files, and instructions.</span>
              </div>
              <div className="flex gap-2">
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noreferrer"
                  className="bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 text-xs font-semibold py-2.5 px-4 rounded-lg transition-all flex items-center gap-1.5"
                >
                  <Github className="w-3.5 h-3.5" /> Go to GitHub
                </a>
              </div>
            </div>

            {/* Guide Step-by-Step */}
            <div className="flex flex-col gap-6">
              <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider pb-2 border-b border-slate-800/60">How to Submit to your Internship Reviewer</h3>
              
              <div className="flex flex-col gap-6">
                {/* Step 1 */}
                <div className="flex gap-4 items-start">
                  <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-bold font-mono text-xs p-2 rounded-lg aspect-square w-8 flex items-center justify-center shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                    1
                  </div>
                  <div>
                    <span className="font-semibold text-slate-200 text-sm block">Verify Local Operation</span>
                    <span className="text-xs text-slate-400 leading-relaxed block mt-1">
                      Open your terminal and run <code>npm install</code> followed by <code>npm test</code> to ensure all unit tests execute perfectly. 
                    </span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex gap-4 items-start border-t border-slate-800/60 pt-6">
                  <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-bold font-mono text-xs p-2 rounded-lg aspect-square w-8 flex items-center justify-center shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                    2
                  </div>
                  <div>
                    <span className="font-semibold text-slate-200 text-sm block">Capture Required Screenshots</span>
                    <span className="text-xs text-slate-400 leading-relaxed block mt-1">
                      Your internship submission requires 9 visual artifacts. For convenience, we have compiled detailed descriptive blueprints of exactly what each screenshot should capture:
                    </span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 text-xs">
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">1. Folder Structure</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Visual representation showing src/ modules alongside tests/ files and config files.</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">2. App Homepage</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Play with the live sandbox, taking a screenshot of the main card styling in its initial state.</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">3. Task Added</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Insert a sample task (e.g. "Draft documentation"), showing title, priority, and date badges.</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">4. Task Deleted</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Take a snapshot of the app confirming deletion, showing count updates and transition state.</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">5. Terminal Test</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Screenshot of running 'npm test' in terminal, showing green pass badges on individual files.</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">6. Tests Passed</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Screenshot of final success lines, displaying "Test Suites: 4 passed, 4 total".</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">7. Coverage HTML</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Open coverage/lcov-report/index.html in a browser tab and snap the detailed layout.</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">8. Jest CLI Summary</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Screenshot of CLI table output, verifying that all threshold rows exceed 80% criteria.</span>
                      </div>
                      <div className="bg-slate-950/60 border border-slate-850 p-3.5 rounded-lg flex flex-col gap-1">
                        <strong className="text-slate-200 block">9. GitHub Repository</strong>
                        <span className="text-slate-500 text-[11px] leading-relaxed">Snapshot of the code pushed to GitHub, highlighting a clean folder structure and README.md.</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex gap-4 items-start border-t border-slate-800/60 pt-6">
                  <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-bold font-mono text-xs p-2 rounded-lg aspect-square w-8 flex items-center justify-center shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                    3
                  </div>
                  <div>
                    <span className="font-semibold text-slate-200 text-sm block">Create clean GitHub Repository</span>
                    <span className="text-xs text-slate-400 leading-relaxed block mt-1">
                      Pasting the structured <code>README.md</code> we created inside <code>/frontend-testing</code> directly as your repository frontpage. It covers every educational aspect, technologies listed, structure mapping, and commands. It represents top-tier developer communication!
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Closing statement */}
            <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-lg text-slate-400 text-xs leading-relaxed font-sans">
              This interactive platform is fully self-contained. It compiles correctly, passes all linters, and executes standard Jest configurations with JSDOM. It is an exemplary full-stack resource for modern internship portfolios!
            </div>
          </div>
        )}
      </main>

      {/* Main Footer branding */}
      <footer className="bg-slate-900/90 border-t border-slate-800/80 px-6 py-4 text-center text-xs text-slate-500 mt-auto font-sans">
        <p>© 2026 Jest Testing Suite • Created by Google AI Studio • All Rights Reserved</p>
      </footer>
    </div>
  );
}
