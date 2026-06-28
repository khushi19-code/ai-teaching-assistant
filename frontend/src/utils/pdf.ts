/**
 * PDF generation for explanations and quizzes using jsPDF.
 *
 * We build the PDF from the structured data (not a screenshot) so the output is
 * crisp, selectable text — useful for teachers to print handouts. jsPDF is
 * imported lazily (dynamic `import()`) so the ~150 kB library is only fetched
 * when a teacher actually downloads something, keeping the initial load light.
 */
import type { jsPDF as JsPdf } from 'jspdf';
import type { ExplanationPayload, QuizPayload } from '@/types';

const MARGIN = 16;
const LINE_HEIGHT = 7;

interface Cursor {
  doc: JsPdf;
  y: number;
  pageWidth: number;
  pageHeight: number;
}

async function createCursor(): Promise<Cursor> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  return {
    doc,
    y: MARGIN,
    pageWidth: doc.internal.pageSize.getWidth(),
    pageHeight: doc.internal.pageSize.getHeight(),
  };
}

function ensureSpace(cursor: Cursor, needed = LINE_HEIGHT): void {
  if (cursor.y + needed > cursor.pageHeight - MARGIN) {
    cursor.doc.addPage();
    cursor.y = MARGIN;
  }
}

function writeParagraph(
  cursor: Cursor,
  text: string,
  options: { size?: number; bold?: boolean; gap?: number } = {},
): void {
  const { size = 12, bold = false, gap = 2 } = options;
  cursor.doc.setFont('helvetica', bold ? 'bold' : 'normal');
  cursor.doc.setFontSize(size);
  const maxWidth = cursor.pageWidth - MARGIN * 2;
  const lines = cursor.doc.splitTextToSize(text, maxWidth) as string[];
  lines.forEach((line) => {
    ensureSpace(cursor);
    cursor.doc.text(line, MARGIN, cursor.y);
    cursor.y += LINE_HEIGHT;
  });
  cursor.y += gap;
}

function safeFileName(title: string, fallback: string): string {
  const base = title.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '');
  return `${(base || fallback).toLowerCase()}.pdf`;
}

/** Build and download a PDF for an explanation. */
export async function downloadExplanationPdf(
  explanation: ExplanationPayload,
): Promise<void> {
  const cursor = await createCursor();

  writeParagraph(cursor, 'AI Teaching Assistant — Explanation', { size: 10 });
  writeParagraph(cursor, explanation.title, { size: 20, bold: true, gap: 4 });

  writeParagraph(cursor, 'Explanation', { size: 14, bold: true });
  writeParagraph(cursor, explanation.spoken_explanation, { size: 12, gap: 4 });

  if (explanation.key_points.length > 0) {
    writeParagraph(cursor, 'Key Points', { size: 14, bold: true });
    explanation.key_points.forEach((point) => {
      writeParagraph(cursor, `• ${point}`, { size: 12, gap: 1 });
    });
  }

  const steps = Array.isArray(explanation.visual_data?.steps)
    ? (explanation.visual_data.steps as string[])
    : [];
  if (steps.length > 0) {
    cursor.y += 2;
    writeParagraph(cursor, 'Visual Flow', { size: 14, bold: true });
    writeParagraph(cursor, steps.join('  →  '), { size: 12 });
  }

  cursor.doc.save(safeFileName(explanation.title, 'explanation'));
}

/** Build and download a PDF for a quiz (includes an answer key). */
export async function downloadQuizPdf(quiz: QuizPayload): Promise<void> {
  const cursor = await createCursor();

  writeParagraph(cursor, 'AI Teaching Assistant — Quiz', { size: 10 });
  writeParagraph(cursor, quiz.title, { size: 20, bold: true, gap: 4 });

  quiz.questions.forEach((q, index) => {
    writeParagraph(cursor, `Q${index + 1}. ${q.question}`, { size: 13, bold: true, gap: 1 });
    q.options.forEach((option, optIndex) => {
      const letter = String.fromCharCode(65 + optIndex);
      writeParagraph(cursor, `   ${letter}) ${option}`, { size: 12, gap: 0 });
    });
    cursor.y += 3;
  });

  // Answer key on a fresh page.
  cursor.doc.addPage();
  cursor.y = MARGIN;
  writeParagraph(cursor, 'Answer Key', { size: 16, bold: true, gap: 3 });
  quiz.questions.forEach((q, index) => {
    writeParagraph(cursor, `Q${index + 1}. ${q.answer}`, { size: 12, bold: true, gap: 0 });
    if (q.explanation) {
      writeParagraph(cursor, q.explanation, { size: 11, gap: 2 });
    }
  });

  cursor.doc.save(safeFileName(quiz.title, 'quiz'));
}
