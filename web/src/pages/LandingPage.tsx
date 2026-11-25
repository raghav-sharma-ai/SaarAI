import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Layers,
  Lock,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { enterDemoMode, user } = useAuth();
  const navigate = useNavigate();

  const handleLaunchDemo = () => {
    enterDemoMode();
    navigate('/app');
  };

  const features = [
    {
      icon: Upload,
      title: 'Resilient 500 MB Video Uploads',
      desc: 'Two-phase direct-to-S3 presigned uploads guarantee failed transfers never leave corrupted records in your library.',
    },
    {
      icon: Clock,
      title: 'Timestamped Transcript Studio',
      desc: 'Manually enter and refine English lecture segments with millisecond precision synced directly to video playback.',
    },
    {
      icon: Sparkles,
      title: '6-Part Structured AI Study Notes',
      desc: 'Synthesize executive summaries, key takeaways, vocabulary definitions, important deadlines, action items, and flashcards.',
    },
    {
      icon: Search,
      title: 'Instant Full-Text Search',
      desc: 'Search across every transcript segment and generated note with contextual highlights strictly scoped to your account.',
    },
    {
      icon: Download,
      title: 'Markdown & PDF Study Sheets',
      desc: 'Export clean, print-ready PDF study guides or GitHub-flavored Markdown to Notion, Obsidian, or Google Docs.',
    },
    {
      icon: Eye,
      title: 'WCAG 2.1 AAA Accessibility First',
      desc: 'Built-in Yellow-on-Black high-contrast mode, dynamic text scaling up to 130%+, keyboard navigation, and 44px+ targets.',
    },
  ];

  const studySections = [
    'Executive Summary',
    'Key Takeaways',
    'Vocabulary & Definitions',
    'Important Dates & Deadlines',
    'Checkable Action Items',
    'Active-Recall Flashcards',
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                }}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Version 0.1 — Built for Deaf &amp; Hard-of-Hearing Students
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]"
                style={{ color: 'var(--text-primary)' }}
              >
                Turn interpreter lecture recordings into{' '}
                <span style={{ color: 'var(--accent)' }}>structured study notes.</span>
              </h1>

              <p
                className="text-lg sm:text-xl leading-relaxed max-w-2xl"
                style={{ color: 'var(--text-secondary)' }}
              >
                SignNotes AI pairs your uploaded lecture videos with a calm, high-contrast
                timestamped transcript editor—then transforms your verified transcript into
                summaries, definitions, deadlines, and active-recall flashcards.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                {user ? (
                  <Link
                    to="/app"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-base shadow-sm touch-target"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                  >
                    Open Your Workspace
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleLaunchDemo}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-base shadow-sm cursor-pointer touch-target"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                    >
                      Try Interactive Demo
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <Link
                      to="/auth?mode=signup"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-base border touch-target"
                      style={{
                        borderColor: 'var(--border-strong)',
                        backgroundColor: 'var(--surface)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Create Student Account
                    </Link>
                  </>
                )}
              </div>

              <div
                className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-sm font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  Private per-student storage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  Try High-Contrast mode in header ↑
                </span>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="lg:col-span-5">
              <div
                className="rounded-2xl border-2 p-6 shadow-lg space-y-5"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      Sample Output • BIO 101
                    </p>
                    <h2 className="font-bold text-lg mt-0.5" style={{ color: 'var(--text-primary)' }}>
                      Mitosis &amp; Cell Cycle Checkpoints
                    </h2>
                  </div>
                  <span
                    className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)' }}
                  >
                    READY
                  </span>
                </div>

                <div
                  className="rounded-xl p-4 border space-y-2"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--accent)' }}>
                    <span>⏱ 00:31 — 00:52</span>
                    <span>Manual Transcript</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    “At the metaphase checkpoint, kinetochore microtubules must attach properly
                    to every chromosome before anaphase can separate sister chromatids.”
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Generated AI Study Pack
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {studySections.map((sec) => (
                      <div
                        key={sec}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--surface)',
                          borderColor: 'var(--border)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--success)' }} aria-hidden="true" />
                        <span>{sec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--accent)' }}>
            Version 0.1 Capabilities
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Everything you need to capture, review, and master lectures.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="p-6 rounded-2xl border space-y-3"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Transparent Roadmap & Architecture */}
      <section
        className="border-t py-20"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 items-start">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--accent)' }}>
                <Layers className="w-4 h-4" aria-hidden="true" />
                Product Roadmap
              </div>
              <h2 className="text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                Honest engineering, built in focused milestones.
              </h2>
              <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Version 0.1 intentionally focuses on rock-solid media storage, manual timestamped
                transcripts, and accurate AI note synthesis—with clean architectural boundaries
                prepared for future sign-language recognition models.
              </p>
            </div>

            <div className="space-y-4">
              <div
                className="p-5 rounded-xl border-2"
                style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                    v0.1 — Manual Transcripts to AI Study Notes (Live Now)
                  </span>
                  <span className="text-xs font-mono font-bold" style={{ color: 'var(--accent)' }}>
                    CURRENT
                  </span>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Secure 500 MB uploads, playback, manual timestamped transcript editor, 6-part AI
                  notes, flashcards, full-text search, and Markdown/PDF exports.
                </p>
              </div>

              <div
                className="p-5 rounded-xl border"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-elevated)' }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                    v0.2+ — Automated Sign-Language Recognition Pipeline
                  </span>
                  <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                    PLANNED
                  </span>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Dedicated offline ML pipeline in <code className="font-mono">/ml</code> for
                  continuous ASL/BSL interpreter video-to-English draft transcription.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-auto" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-sm" style={{ color: 'var(--text-muted)' }}>
          <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            SignNotes AI (SaarAI) — Version 0.1
          </div>
          <div className="flex items-center gap-6">
            <a
              href="https://github.com/raghav-sharma-ai/SaarAI"
              target="_blank"
              rel="noreferrer"
              className="hover:underline font-medium"
            >
              GitHub Repository
            </a>
            <Link to="/auth" className="hover:underline font-medium">
              Student Login
            </Link>
            <button
              type="button"
              onClick={handleLaunchDemo}
              className="hover:underline font-semibold cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              Interactive Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
