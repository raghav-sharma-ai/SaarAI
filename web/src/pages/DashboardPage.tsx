import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  FileVideo,
  HardDrive,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { backendApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Recording } from '../types';

const MAX_BYTES = 500 * 1024 * 1024; // 500 MB

export const DashboardPage: React.FC = () => {
  const { user, isDemo, demoRecordings, setDemoRecordings, setDemoTranscripts, setDemoNotes } =
    useAuth();

  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload modal state
  const [showUpload, setShowUpload] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const loadRecordings = async () => {
    setError(null);
    if (isDemo) {
      setRecordings(demoRecordings);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await backendApi.listRecordings();
      setRecordings(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load recordings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecordings();
  }, [isDemo, demoRecordings]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BYTES) {
      setUploadError('Video exceeds the 500 MB maximum file size limit.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!uploadTitle.trim()) {
      setUploadTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError('Please select a video file (MP4, MOV, or WebM).');
      return;
    }
    if (!uploadTitle.trim()) {
      setUploadError('Please enter a lecture title.');
      return;
    }

    setUploading(true);
    setUploadError(null);
    setProgress(15);

    try {
      if (isDemo) {
        // Simulate resilient two-phase upload in Demo Mode
        await new Promise((r) => setTimeout(r, 350));
        setProgress(65);
        await new Promise((r) => setTimeout(r, 350));
        setProgress(100);

        const localUrl = URL.createObjectURL(selectedFile);
        const newRec: Recording = {
          id: `rec-${Date.now()}`,
          user_id: user?.id || 'demo',
          title: uploadTitle.trim(),
          file_key: `recordings/demo/${crypto.randomUUID()}.mp4`,
          file_size_bytes: selectedFile.size,
          mime_type: selectedFile.type || 'video/mp4',
          duration_seconds: null,
          status: 'ready',
          presigned_playback_url: localUrl,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setDemoRecordings((prev) => [newRec, ...prev]);
      } else {
        const created = await backendApi.uploadRecording(
          selectedFile,
          uploadTitle.trim(),
          (pct) => setProgress(pct)
        );
        setRecordings((prev) => [created, ...prev]);
      }

      setShowUpload(false);
      setSelectedFile(null);
      setUploadTitle('');
      setProgress(0);
    } catch (err: unknown) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Upload failed. No broken database record was created.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const confirmed = window.confirm(
      `Permanently delete "${title}" along with all transcripts, AI notes, and flashcards?`
    );
    if (!confirmed) return;

    if (isDemo) {
      setDemoRecordings((prev) => prev.filter((r) => r.id !== id));
      setDemoTranscripts((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setDemoNotes((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      return;
    }

    try {
      await backendApi.deleteRecording(id);
      setRecordings((prev) => prev.filter((r) => r.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete recording.');
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Your Lecture Recordings
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Upload interpreter videos (up to 500 MB), edit timestamped transcripts, and generate AI
            study notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowUpload(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm shadow-sm cursor-pointer touch-target"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          Upload Video
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl border flex items-center gap-3 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger)',
            color: 'var(--danger)',
          }}
        >
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
          Loading your recordings...
        </div>
      ) : recordings.length === 0 ? (
        <div
          className="rounded-2xl border-2 border-dashed p-14 text-center space-y-4"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
        >
          <FileVideo className="w-12 h-12 mx-auto" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
          <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            No recordings yet
          </h2>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text-muted)' }}>
            Upload your first sign-language interpreted lecture video to start entering timestamped
            transcripts and generating AI study notes.
          </p>
          <button
            type="button"
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm cursor-pointer touch-target"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            Upload Your First Recording
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recordings.map((rec) => {
            const mb = (rec.file_size_bytes / (1024 * 1024)).toFixed(1);
            const dateStr = new Date(rec.created_at).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <article
                key={rec.id}
                className="rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-shadow hover:shadow-md"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="text-xs font-bold px-2.5 py-1 rounded-full uppercase"
                      style={{
                        backgroundColor:
                          rec.status === 'ready' ? 'var(--success-bg)' : 'var(--warning-bg)',
                        color: rec.status === 'ready' ? 'var(--success)' : 'var(--warning)',
                      }}
                    >
                      {rec.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(rec.id, rec.title)}
                      aria-label={`Delete ${rec.title}`}
                      className="p-2 rounded-lg border hover:opacity-80 cursor-pointer"
                      style={{
                        borderColor: 'var(--border)',
                        color: 'var(--danger)',
                        backgroundColor: 'var(--surface-elevated)',
                      }}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <h2 className="text-lg font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                    {rec.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {dateStr}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                      {mb} MB
                    </span>
                  </div>
                </div>

                <Link
                  to={`/app/recordings/${rec.id}`}
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl font-bold text-sm touch-target"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                >
                  Open Studio &amp; Notes →
                </Link>
              </article>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-modal-title"
        >
          <div
            className="w-full max-w-lg rounded-2xl border-2 p-6 space-y-5 shadow-xl"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center justify-between">
              <h2 id="upload-modal-title" className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
                Upload Lecture Video
              </h2>
              <button
                type="button"
                onClick={() => setShowUpload(false)}
                aria-label="Close upload dialog"
                className="p-2 rounded-lg cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl border text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  borderColor: 'var(--danger)',
                  color: 'var(--danger)',
                }}
              >
                {uploadError}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="video-file"
                  className="block text-sm font-semibold mb-1.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Video File (MP4, MOV, WebM — Max 500 MB)
                </label>
                <input
                  id="video-file"
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="w-full p-3 rounded-xl border text-sm cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-primary)',
                  }}
                />
                {selectedFile && (
                  <p className="text-xs mt-1.5 font-medium" style={{ color: 'var(--success)' }}>
                    Selected: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="lecture-title"
                  className="block text-sm font-semibold mb-1.5"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Lecture Title
                </label>
                <input
                  id="lecture-title"
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  disabled={uploading}
                  placeholder="e.g., BIO 101 — Cell Division Interpreter"
                  className="w-full px-3.5 py-2.5 rounded-xl border text-base touch-target"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {uploading && (
                <div className="space-y-1.5">
                  <div
                    className="w-full h-3 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--surface-elevated)' }}
                  >
                    <div
                      className="h-full transition-all"
                      style={{ width: `${progress}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                  <p className="text-xs font-semibold text-center" style={{ color: 'var(--text-muted)' }}>
                    Uploading securely: {progress}%
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  disabled={uploading}
                  className="flex-1 py-3 rounded-xl border font-bold text-sm cursor-pointer touch-target"
                  style={{
                    borderColor: 'var(--border)',
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 py-3 rounded-xl font-bold text-sm cursor-pointer touch-target disabled:opacity-60"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
                >
                  {uploading ? 'Uploading...' : 'Confirm & Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
