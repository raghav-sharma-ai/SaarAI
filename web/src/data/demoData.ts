import { Note, Recording, TranscriptSegment, User } from '../types';

export const DEMO_USER: User = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'jordan.student@gallaudet.edu',
  full_name: 'Jordan Rivera',
  is_active: true,
  created_at: '2026-11-18T10:00:00Z',
};

export const INITIAL_DEMO_RECORDINGS: Recording[] = [
  {
    id: 'rec-bio-101',
    user_id: DEMO_USER.id,
    title: 'BIO 101 — Mitosis & Cell Cycle Checkpoints',
    file_key: 'recordings/demo/bio-101-mitosis.mp4',
    file_size_bytes: 84_500_000,
    mime_type: 'video/mp4',
    duration_seconds: 1840,
    status: 'ready',
    created_at: '2026-11-22T14:30:00Z',
    updated_at: '2026-11-22T14:35:00Z',
  },
  {
    id: 'rec-cs-204',
    user_id: DEMO_USER.id,
    title: 'CS 204 — TCP Three-Way Handshake & Flow Control',
    file_key: 'recordings/demo/cs-204-tcp.mp4',
    file_size_bytes: 129_200_000,
    mime_type: 'video/mp4',
    duration_seconds: 2610,
    status: 'ready',
    created_at: '2026-11-20T09:15:00Z',
    updated_at: '2026-11-20T09:20:00Z',
  },
];

export const INITIAL_DEMO_TRANSCRIPTS: Record<string, TranscriptSegment[]> = {
  'rec-bio-101': [
    {
      id: 'seg-1',
      recording_id: 'rec-bio-101',
      start_time_ms: 0,
      end_time_ms: 14000,
      text: 'Welcome back everyone. Today we are breaking down eukaryotic mitosis and how cell cycle checkpoints prevent uncontrolled division.',
      sequence_order: 0,
    },
    {
      id: 'seg-2',
      recording_id: 'rec-bio-101',
      start_time_ms: 14001,
      end_time_ms: 31000,
      text: 'During prophase, chromatin condenses into tightly packed sister chromatids joined at the centromere, and the mitotic spindle begins forming.',
      sequence_order: 1,
    },
    {
      id: 'seg-3',
      recording_id: 'rec-bio-101',
      start_time_ms: 31001,
      end_time_ms: 52000,
      text: 'At the metaphase checkpoint, kinetochore microtubules must attach properly to every chromosome before anaphase can separate sister chromatids.',
      sequence_order: 2,
    },
    {
      id: 'seg-4',
      recording_id: 'rec-bio-101',
      start_time_ms: 52001,
      end_time_ms: 70000,
      text: 'Reminder: Lab Practical 3 on onion root tip mitosis slides is scheduled for Friday, December 4. Submit your pre-lab worksheet by Wednesday.',
      sequence_order: 3,
    },
  ],
  'rec-cs-204': [
    {
      id: 'seg-cs-1',
      recording_id: 'rec-cs-204',
      start_time_ms: 0,
      end_time_ms: 18000,
      text: 'TCP guarantees reliable, in-order byte delivery over unreliable IP networks by establishing state with a three-way handshake: SYN, SYN-ACK, and ACK.',
      sequence_order: 0,
    },
    {
      id: 'seg-cs-2',
      recording_id: 'rec-cs-204',
      start_time_ms: 18001,
      end_time_ms: 42000,
      text: 'Flow control uses the receiver advertised window (rwnd) so a fast sender never overwhelms a slow receiver buffer. Congestion control uses cwnd.',
      sequence_order: 1,
    },
  ],
};

export const INITIAL_DEMO_NOTES: Record<string, Note> = {
  'rec-bio-101': {
    id: 'note-bio-101',
    recording_id: 'rec-bio-101',
    summary:
      'This lecture explains the stages of eukaryotic mitosis with emphasis on chromosome condensation in prophase and quality-control regulation at the metaphase checkpoint. Proper kinetochore microtubule attachment ensures equal distribution of genetic material into two genetically identical daughter cells.',
    key_points: [
      'Mitosis produces two genetically identical daughter cells from a single eukaryotic parent cell.',
      'During prophase, chromatin condenses into sister chromatids linked at the centromere while the mitotic spindle assembles.',
      'The metaphase (spindle) checkpoint verifies kinetochore attachment on all chromosomes prior to anaphase separation.',
      'Cell cycle checkpoints safeguard genomic stability by halting division when errors occur.',
    ],
    definitions: [
      {
        term: 'Prophase',
        definition:
          'First phase of mitosis where chromatin condenses into visible sister chromatids and spindle fibers begin to form.',
      },
      {
        term: 'Centromere',
        definition:
          'Specialized chromosomal region joining two sister chromatids where kinetochores assemble.',
      },
      {
        term: 'Metaphase Checkpoint',
        definition:
          'Regulatory mechanism confirming that every chromosome is attached to spindle microtubules before anaphase begins.',
      },
    ],
    important_dates: [
      { date: 'Wednesday', event: 'Pre-lab worksheet submission deadline' },
      { date: 'Friday, December 4', event: 'Lab Practical 3 — Onion root tip mitosis slides' },
    ],
    action_items: [
      {
        task: 'Complete and submit the mitosis pre-lab worksheet',
        assignee: 'Student',
        deadline: 'Wednesday',
      },
      {
        task: 'Review onion root tip microscope diagrams for prophase, metaphase, and anaphase',
        assignee: 'Student',
        deadline: 'Friday, December 4',
      },
    ],
    status: 'completed',
    error_message: null,
    flashcards: [
      {
        id: 'fc-1',
        note_id: 'note-bio-101',
        front: 'What key structural change happens to chromatin during prophase?',
        back: 'Chromatin condenses into tightly packed sister chromatids joined at the centromere as the mitotic spindle forms.',
        sequence_order: 0,
      },
      {
        id: 'fc-2',
        note_id: 'note-bio-101',
        front: 'What must be verified at the metaphase checkpoint before anaphase starts?',
        back: 'Kinetochore microtubules must be properly attached to every chromosome.',
        sequence_order: 1,
      },
      {
        id: 'fc-3',
        note_id: 'note-bio-101',
        front: 'When is Lab Practical 3 on onion root tip slides scheduled?',
        back: 'Friday, December 4 (with the pre-lab worksheet due Wednesday).',
        sequence_order: 2,
      },
    ],
    created_at: '2026-11-22T14:40:00Z',
    updated_at: '2026-11-22T14:40:00Z',
  },
};
