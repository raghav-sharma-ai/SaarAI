import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, Search } from 'lucide-react';
import { backendApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { SearchResultData } from '../types';

export const SearchPage: React.FC = () => {
  const { isDemo, demoRecordings, demoTranscripts, demoNotes } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultData | null>(null);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    setSearching(true);
    try {
      if (isDemo) {
        const lower = q.toLowerCase();
        const recTitleMap = new Map(demoRecordings.map((r) => [r.id, r.title]));

        const transcripts = Object.entries(demoTranscripts).flatMap(([recId, segs]) =>
          segs
            .filter((s) => s.text.toLowerCase().includes(lower))
            .map((s) => ({
              recording_id: recId,
              recording_title: recTitleMap.get(recId) || 'Lecture',
              segment_id: s.id,
              start_time_ms: s.start_time_ms,
              headline: s.text,
            }))
        );

        const notes = Object.entries(demoNotes)
          .filter(([, n]) => n.summary.toLowerCase().includes(lower))
          .map(([recId, n]) => ({
            recording_id: recId,
            recording_title: recTitleMap.get(recId) || 'Lecture',
            note_id: n.id,
            match_source: 'summary',
            headline: n.summary,
          }));

        setResults({ query: q, transcripts, notes });
      } else {
        const data = await backendApi.search(q);
        setResults(data);
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
          Search Notes &amp; Transcripts
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Instantly find concepts, vocabulary terms, or deadlines across all of your lectures.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="global-search" className="sr-only">
          Search query
        </label>
        <input
          id="global-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try searching 'mitosis', 'checkpoint', or 'TCP'..."
          className="flex-1 px-4 py-3 rounded-xl border text-base touch-target"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="submit"
          disabled={searching}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-base cursor-pointer touch-target"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
        >
          <Search className="w-5 h-5" aria-hidden="true" />
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {results && (
        <div className="space-y-6">
          {results.transcripts.length === 0 && results.notes.length === 0 ? (
            <div
              className="p-10 rounded-2xl border text-center text-sm"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text-muted)',
              }}
            >
              No matches found for “{results.query}”.
            </div>
          ) : (
            <>
              {results.transcripts.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    Transcript Matches ({results.transcripts.length})
                  </h2>
                  {results.transcripts.map((m) => (
                    <Link
                      key={m.segment_id}
                      to={`/app/recordings/${m.recording_id}`}
                      className="block p-5 rounded-xl border hover:shadow-sm transition-shadow space-y-1.5"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                    >
                      <p className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                        {m.recording_title}
                      </p>
                      <p
                        className="text-base leading-relaxed"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {m.headline.replace(/<\/?b>/g, '')}
                      </p>
                    </Link>
                  ))}
                </section>
              )}

              {results.notes.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--accent)' }}>
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    Study Note Matches ({results.notes.length})
                  </h2>
                  {results.notes.map((m) => (
                    <Link
                      key={m.note_id}
                      to={`/app/recordings/${m.recording_id}`}
                      className="block p-5 rounded-xl border hover:shadow-sm transition-shadow space-y-1.5"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
                    >
                      <p className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                        {m.recording_title}
                      </p>
                      <p
                        className="text-base leading-relaxed"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {m.headline.replace(/<\/?b>/g, '')}
                      </p>
                    </Link>
                  ))}
                </section>
              )}
            </>
          )}
        </div>
      )}
    </main>
  );
};
