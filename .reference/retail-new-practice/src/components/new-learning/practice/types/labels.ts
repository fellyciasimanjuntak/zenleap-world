/**
 * The "Tipe Soal" label, in the v1 explanation page's wording. v2 splits some
 * of v1's types by medium (`-audio`, `-algo`, `-math`), which the learner does
 * not need to see — those collapse onto the same label.
 *
 * Sits beside `LEGACY_PROBLEM_TYPES` rather than in `explanation/`: the
 * session screen names the type too, and it had to reach across into the
 * review folder for it.
 */
const QUESTION_TYPE_LABELS: Record<string, string> = {
  "pilgan-single": "Single Choice",
  "pilgan-single-audio": "Single Choice",
  "pilgan-multi": "Multiple Choice",
  "pilgan-multi-audio": "Multiple Choice",
  sequencing: "Sequencing",
  "sequencing-math": "Sequencing",
  ordering: "Ordering",
  "ordering-math": "Ordering",
  pairing: "Pairing",
  categorize: "Categorize",
  qna: "Question & Answer",
  "qna-audio": "Question & Answer",
  "qna-algo": "Question & Answer",
  "qna-listening-algo": "Question & Answer",
  essay: "Essay",
  "essay-audio": "Essay",
  speaking: "Speaking",
  "speaking-algo": "Speaking",
  pronunciation: "Pronunciation",
};

export function getQuestionTypeLabel(type: string): string {
  return QUESTION_TYPE_LABELS[type] ?? type.toUpperCase();
}
