/** Shared, content-level constants for the UI. */

export interface ExamplePrompt {
  label: string;
  text: string;
  kind: 'explanation' | 'quiz';
}

/** Example prompts shown on the landing page. */
export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  { label: 'Explain Photosynthesis', text: 'Explain Photosynthesis to Class 8', kind: 'explanation' },
  { label: "Explain Newton's Laws", text: "Explain Newton's Laws of Motion", kind: 'explanation' },
  { label: 'Explain the Water Cycle', text: 'Explain the Water Cycle', kind: 'explanation' },
  { label: 'Create a Science Quiz', text: 'Create a 5 question science quiz', kind: 'quiz' },
  { label: 'Create a Math Quiz', text: 'Create a 5 question math quiz on fractions', kind: 'quiz' },
  { label: 'Explain Gravity', text: 'Explain Gravity simply', kind: 'explanation' },
];

/** Human-readable labels for each assistant status (loading overlay). */
export const STATUS_LABELS: Record<string, string> = {
  recording: 'Listening…',
  transcribing: 'Transcribing your voice…',
  thinking: 'Thinking…',
  generating_explanation: 'Generating explanation…',
  generating_quiz: 'Generating quiz…',
  speaking: 'Speaking…',
};

export const MAX_HISTORY = 50;
