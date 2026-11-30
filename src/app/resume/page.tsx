"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  FileText, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Check, 
  Zap,
  Code,
  Layers,
  Clock,
  Briefcase
} from "lucide-react";
import { getStoredResume, saveStoredResume, getStoredLLMConfig } from "@/lib/db/mock-store";
import { ExtractedResume, RoleType } from "@/lib/types";
import { ROLE_CONFIGS } from "@/lib/utils";
import { ResumeScannerVisual } from "@/components/ResumeScannerVisual";

export default function ResumePage() {
  const router = useRouter();
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("Alex_Morgan_Resume.pdf");
  const [analyzing, setAnalyzing] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedResume | null>(null);

  useEffect(() => {
    const existing = getStoredResume();
    if (existing) {
      setExtracted(existing);
      setFileName(existing.fileName);
    }
  }, []);

  const sampleResumeContent = `
Alex Morgan
Senior Fullstack & Distributed Systems Engineer
San Francisco, CA • alex.morgan@example.com • github.com/alexmorgan

SUMMARY
Fullstack Engineer with 5+ years of experience building high-scale web platforms, distributed caching layers, and high-performance React applications. Passionate about system latency, microservices architecture, and developer productivity.

EXPERIENCE
Staff Software Engineer — StreamFlow Inc. (2022 - Present)
• Architected a real-time event streaming platform using Redis Pub/Sub, Node.js, and WebSockets serving 50,000+ concurrent connections.
• Reduced p99 API latency by 64% by implementing multi-region caching and read-replica routing in PostgreSQL with Prisma.
• Spearheaded Next.js App Router migration, cutting initial bundle size by 45% and elevating Core Web Vitals LCP to 1.1s.

Fullstack Engineer — CloudPulse SaaS (2020 - 2022)
• Built core billing and subscription pipeline integrating Stripe API, supporting $12M+ ARR with zero idempotency double-charges.
• Designed automated CI/CD deployment pipelines on AWS using Kubernetes, Docker, and Terraform.
• Mentored 4 junior engineers on clean TypeScript patterns, unit testing with Vitest, and API contract testing.

SKILLS
Languages: TypeScript, JavaScript, Python, Go, SQL
Frontend: React, Next.js, Tailwind CSS, Redux, WebSockets
Backend: Node.js, Express, PostgreSQL, Redis, Kafka, GraphQL
DevOps: Docker, Kubernetes, AWS, Terraform, CI/CD, Git
  `.trim();

  const handleUseSample = () => {
    setResumeText(sampleResumeContent);
    setFileName("Alex_Morgan_FAANG_Resume.pdf");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      // Read text if available, or simulate PDF text parsing
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text && text.length > 50) {
          setResumeText(text);
        } else {
          setResumeText(sampleResumeContent);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleAudit = async () => {
    const content = resumeText || sampleResumeContent;
    setAnalyzing(true);

    try {
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: content, fileName, llmConfig: getStoredLLMConfig() })
      });
      const data = await res.json();
      if (data.success && data.resume) {
        setExtracted(data.resume);
        saveStoredResume(data.resume);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStartInterviewWithResume = () => {
    if (extracted) {
      router.push(`/interview/new?role=${extracted.targetRole}&resume=true`);
    } else {
      router.push("/interview/new");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI-Powered Resume Scanner & ATS Auditor</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Upload Your Resume
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl">
          We parse your technical skills, past architectures, and calculate your ATS readiness score. The extracted context directly powers personalized interview questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Upload / Paste */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-indigo-500" />
              Upload Resume (PDF, DOCX, TXT)
            </h3>

            {/* Dropzone */}
            <label className="border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-indigo-500 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-zinc-50/50 dark:bg-zinc-950/40">
              <FileText className="w-8 h-8 text-indigo-500 mb-2" />
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Click to browse or drag file here
              </span>
              <span className="text-[11px] text-zinc-400 mt-1">
                Supported formats: PDF, DOCX, TXT (up to 10MB)
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 truncate max-w-[200px]">
                Selected: {fileName}
              </span>
              <button
                onClick={handleUseSample}
                className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
              >
                Insert Sample FAANG Resume
              </button>
            </div>

            {/* Textarea for raw text */}
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Or Paste Resume Text
              </label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste the text of your resume here to analyze skills and ATS readiness..."
                rows={8}
                className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>

            <button
              onClick={handleAudit}
              disabled={analyzing}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs transition-all shadow-md shadow-indigo-600/25 flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Extracting Skills with AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Scan Resume & Extract Skills
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: AI Extraction & ATS Scorecard */}
        <div className="lg:col-span-7 space-y-6">
          {extracted ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* ATS Score Header Card */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950 via-zinc-900 to-zinc-950 text-white border border-indigo-500/30 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase font-semibold text-indigo-400 tracking-wider">
                      Resume Audit Complete
                    </span>
                    <h3 className="text-xl font-bold">{extracted.name || "Alex Morgan"}</h3>
                    <p className="text-xs text-zinc-300">
                      Best fit: {ROLE_CONFIGS[extracted.targetRole]?.title || extracted.targetRole} (~{extracted.yearsExperience} yrs exp)
                    </p>
                  </div>

                  <div className="flex items-center gap-3 bg-white/10 px-4 py-2.5 rounded-xl border border-white/10">
                    <div className="text-3xl font-extrabold text-emerald-400">
                      {extracted.atsScore}%
                    </div>
                    <div className="text-[11px] leading-tight text-zinc-300 font-medium">
                      ATS Readiness<br />Score
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    onClick={handleStartInterviewWithResume}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition-all flex items-center gap-2"
                  >
                    <span>Start Tailored Mock Interview</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Extracted Skills Tag Cloud */}
              <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Code className="w-4 h-4 text-indigo-500" />
                  Extracted Technical Skills ({extracted.skills.length})
                </h4>
                <div className="flex flex-wrap gap-2">
                  {extracted.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Check className="w-3 h-3 text-emerald-500" />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Top Projects Parsed */}
              <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-indigo-500" />
                  Key Projects & Architectural Highlights
                </h4>
                <div className="space-y-3">
                  {extracted.topProjects.map((proj, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 text-xs"
                    >
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">{proj.title}</div>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{proj.description}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {proj.technologies.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ATS Strengths & Suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 space-y-3">
                  <div className="text-xs font-bold text-emerald-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Resume Strengths
                  </div>
                  <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                    {extracted.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-emerald-500 font-bold">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 space-y-3">
                  <div className="text-xs font-bold text-amber-500 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" /> Recruiter Optimization Tips
                  </div>
                  <ul className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                    {extracted.resumeImprovements.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-500 font-bold">•</span>
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <ResumeScannerVisual
                isScanning={analyzing}
                scanComplete={false}
                fileName={fileName}
                onTriggerScan={handleAudit}
              />
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-center text-xs text-zinc-500">
                <span>💡 Click &ldquo;Scan Resume & Extract Skills&rdquo; or &ldquo;Insert Sample FAANG Resume&rdquo; on the left to run live ATS telemetry.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
