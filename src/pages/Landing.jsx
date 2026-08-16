import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  FileCheck,
  Search,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Sparkles,
  Database
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import Button from '../components/common/Button';

export const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Bot,
      title: "AI Chat",
      description: "Interactive conversational assistant that understands complex academic queries and responds instantly with clean markdown formatting.",
    },
    {
      icon: FileCheck,
      title: "Document-Grounded Answers",
      description: "Every response is strictly grounded in official university PDFs. Clear citations show exact Document Titles and Page Numbers.",
    },
    {
      icon: Search,
      title: "Smart Document Search",
      description: "Instant semantic vector search across Academic Regulations, Syllabi, Fee Structures, Examination Guidelines, and Scholarships.",
    },
    {
      icon: Clock,
      title: "24/7 Student Support",
      description: "Eliminate long administrative queues. Get immediate, authoritative answers anytime, anywhere on any device.",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Ask",
      subtitle: "Student Query",
      description: "Type any academic, examination, or administrative question in natural language.",
    },
    {
      step: "02",
      title: "Retrieve",
      subtitle: "FAISS Vector Search",
      description: "FastAPI RAG engine searches uploaded institutional PDFs for relevant text chunks.",
    },
    {
      step: "03",
      title: "Generate",
      subtitle: "Gemini Grounding",
      description: "Gemini LLM synthesizes a grounded answer using only retrieved document context.",
    },
    {
      step: "04",
      title: "Answer",
      subtitle: "Response + Sources",
      description: "Receive an accurate response accompanied by clickable source document citations.",
    },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white py-16 sm:py-24 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>IBM Generative AI Internship Project</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1]">
                Your AI Companion for <span className="text-blue-600">Academic Support</span>
              </h1>
              <p className="text-lg sm:text-xl text-slate-600 font-normal leading-relaxed max-w-2xl">
                Ask questions and get intelligent answers grounded in your institution's official documents. Zero hallucinations, 100% verified sources.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  icon={Bot}
                  onClick={() => navigate('/dashboard')}
                >
                  Ask EduAssist
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  icon={ArrowRight}
                  onClick={() => {
                    const el = document.getElementById('features');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Explore Features
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Official University Guidelines</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  <span>Retrieval-Augmented Generation</span>
                </div>
              </div>
            </div>

            {/* Right Visual Representation (Subtle Document + AI Visual) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6 shadow-sm relative">
                {/* Mock Chat Card */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 text-left shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-500"></div>
                      <span className="text-xs font-semibold text-slate-700">RAG Pipeline Active</span>
                    </div>
                    <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">FAISS Index</span>
                  </div>

                  {/* Student Question Bubble */}
                  <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-900 border border-blue-100 font-medium">
                    <p className="font-semibold text-blue-700 mb-0.5">Student Question:</p>
                    "What is the minimum attendance requirement for end-semester exams?"
                  </div>

                  {/* FAISS Matching vector badge */}
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 px-1">
                    <Database className="h-3.5 w-3.5 text-blue-600" />
                    <span>Top Match: <strong className="text-slate-700">Attendance_Rules.pdf (p. 4)</strong></span>
                  </div>

                  {/* Grounded AI Answer */}
                  <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-800 border border-slate-200 space-y-2">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Bot className="h-3.5 w-3.5 text-blue-600" />
                      Grounded Answer:
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      According to the <strong className="text-slate-800">Student Attendance Rules</strong>, students must maintain a minimum of <strong>75% aggregate attendance</strong>. Condonation up to 10% is available for medical leave.
                    </p>
                    <div className="pt-1 flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold bg-white px-2 py-0.5 rounded border border-slate-200 text-blue-700">
                        📄 Attendance_Rules.pdf (Page 4)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-24 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Core Capabilities</h2>
            <p className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Engineered for Instant, Accurate Student Assistance
            </p>
            <p className="text-slate-600 text-base">
              EduAssist AI bridges the gap between complex institutional documents and student questions.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-6 text-left transition-all hover:border-blue-300 hover:shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 mb-4 border border-blue-100">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 sm:py-24 bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">RAG Query Architecture</h2>
            <p className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              How EduAssist AI Operates
            </p>
            <p className="text-slate-600 text-base">
              A transparent, 4-step pipeline ensuring absolute accuracy and document attribution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {steps.map((step, idx) => (
              <div key={idx} className="relative text-left space-y-3 bg-slate-50 p-6 rounded-xl border border-slate-200">
                <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded border border-blue-200 inline-block">
                  STEP {step.step}
                </span>
                <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{step.subtitle}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 sm:py-24 bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-3.5 py-1 text-xs font-medium text-blue-400 border border-slate-700">
            <FileText className="h-3.5 w-3.5" />
            <span>Built for Institutional Excellence</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white max-w-3xl mx-auto">
            Empowering Students with Authoritative Knowledge
          </h2>
          <p className="text-slate-400 text-base max-w-2xl mx-auto leading-relaxed">
            EduAssist AI was designed as an IBM Generative AI Internship Project to demonstrate production-grade Retrieval-Augmented Generation. By prioritizing official PDFs and enforcing strict fallback rules when information is absent, EduAssist AI guarantees trustworthy academic guidance.
          </p>
          <div className="pt-4">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/dashboard')}
            >
              Start Using EduAssist AI
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Landing;
