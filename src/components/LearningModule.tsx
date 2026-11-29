import React, { useState } from 'react';
import { LESSONS } from '../data/lessons';
import { Lesson } from '../types/market';
import { 
  BookOpen, 
  CheckCircle2, 
  HelpCircle, 
  Award, 
  Clock, 
  ChevronRight, 
  Sparkles,
  Lightbulb,
  Lock,
  Trophy
} from 'lucide-react';

interface LearningModuleProps {
  completedLessonIds: string[];
  onCompleteLesson: (lessonId: string) => void;
  onOpenSimulatorForConcept?: (symbol: string) => void;
}

export const LearningModule: React.FC<LearningModuleProps> = ({
  completedLessonIds,
  onCompleteLesson,
  onOpenSimulatorForConcept
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(LESSONS[0].id);
  const [activeQuizAnswers, setActiveQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  const currentLesson = LESSONS.find(l => l.id === selectedLessonId) || LESSONS[0];
  const isCompleted = completedLessonIds.includes(currentLesson.id);

  const handleOptionSelect = (questionId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    setActiveQuizAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleGradeQuiz = () => {
    setQuizSubmitted(true);
    const questions = currentLesson.quiz || [];
    const allCorrect = questions.every(q => activeQuizAnswers[q.id] === q.correctAnswer);
    if (allCorrect) {
      onCompleteLesson(currentLesson.id);
    }
  };

  const resetQuiz = () => {
    setActiveQuizAnswers({});
    setQuizSubmitted(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar: Module Nav (4 cols) */}
      <div className="lg:col-span-4 bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-sky-600 dark:text-sky-400" />
            <h2 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">Learning Academy</h2>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-mono">
            {completedLessonIds.length} of {LESSONS.length} Done
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-sky-600 h-full transition-all duration-500"
            style={{ width: `${(completedLessonIds.length / LESSONS.length) * 100}%` }}
          />
        </div>

        {/* Lesson List (Sequential Unlock) */}
        <div className="space-y-1.5 pt-1">
          {LESSONS.map((lesson, idx) => {
            const isDone = completedLessonIds.includes(lesson.id);
            const isUnlocked = idx === 0 || isDone || completedLessonIds.includes(LESSONS[idx - 1].id);
            const isSelected = lesson.id === currentLesson.id;

            return (
              <button
                key={lesson.id}
                disabled={!isUnlocked}
                onClick={() => {
                  if (!isUnlocked) return;
                  setSelectedLessonId(lesson.id);
                  resetQuiz();
                }}
                className={`w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                  !isUnlocked
                    ? 'bg-slate-50/70 dark:bg-slate-900/20 border-slate-200/50 dark:border-slate-800/50 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-70'
                    : isSelected
                    ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-400 text-slate-900 dark:text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className="mt-0.5">
                  {isDone ? (
                    <CheckCircle2 size={16} className="text-emerald-500" />
                  ) : !isUnlocked ? (
                    <Lock size={15} className="text-slate-400 dark:text-slate-600" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 flex items-center justify-center text-[10px] text-slate-500 font-mono">
                      {lesson.moduleIndex}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5 font-medium">
                    <span>{lesson.category}</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> {lesson.duration}</span>
                  </div>
                  <h4 className="font-bold text-xs leading-snug line-clamp-1">{lesson.title}</h4>
                </div>
              </button>
            );
          })}
        </div>

        {/* All Modules Mastered Badge */}
        {completedLessonIds.length === LESSONS.length && (
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-50 to-emerald-50 dark:from-amber-950/30 dark:to-emerald-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center gap-3">
            <Trophy size={20} className="text-amber-500 flex-shrink-0" />
            <div>
              <div className="font-extrabold text-xs text-slate-900 dark:text-slate-100">Academy Graduate!</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">All {LESSONS.length} modules mastered.</div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Pane (8 cols) */}
      <div className="lg:col-span-8 bg-white dark:bg-[#0f141e] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        {/* Header */}
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-900">
              Module {currentLesson.moduleIndex}: {currentLesson.category}
            </span>
            {isCompleted && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 size={13} /> Completed
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">{currentLesson.title}</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{currentLesson.summary}</p>
        </div>

        {/* Key Takeaways Card */}
        <div className="bg-sky-50/70 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/60 rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300 flex items-center gap-1.5 mb-2.5">
            <Sparkles size={14} /> Core Educational Principles
          </h3>
          <ul className="space-y-2">
            {currentLesson.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-600 mt-1.5 flex-shrink-0" />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Prose Content */}
        <div className="space-y-4 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
          {currentLesson.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return <h3 key={idx} className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-4 mb-2">{paragraph.replace('### ', '')}</h3>;
            }
            if (paragraph.startsWith('#### ')) {
              return <h4 key={idx} className="text-sm font-bold text-sky-700 dark:text-sky-400 mt-3 mb-1">{paragraph.replace('#### ', '')}</h4>;
            }
            return <p key={idx}>{paragraph}</p>;
          })}
        </div>

        {/* Quiz Assessment */}
        {currentLesson.quiz && currentLesson.quiz.length > 0 && (
          <div className="border-t border-slate-100 dark:border-slate-800 pt-6 mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
                <HelpCircle size={18} className="text-sky-600 dark:text-sky-400" />
                <span>Knowledge Check & Scenario Assessment</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {currentLesson.quiz.length} Questions
              </span>
            </div>

            <div className="space-y-4">
              {currentLesson.quiz.map((q, qIndex) => {
                const selectedOpt = activeQuizAnswers[q.id];

                return (
                  <div key={q.id} className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3">
                    <p className="font-bold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                      <span className="text-sky-600 dark:text-sky-400 mr-2">Q{qIndex + 1}.</span>
                      {q.question}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => {
                        let btnStyle = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300';

                        if (selectedOpt === optIdx) {
                          btnStyle = 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-900 dark:text-sky-200 font-semibold';
                        }

                        if (quizSubmitted) {
                          if (optIdx === q.correctAnswer) {
                            btnStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold';
                          } else if (selectedOpt === optIdx) {
                            btnStyle = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleOptionSelect(q.id, optIdx)}
                            className={`w-full text-left p-3 rounded-lg border text-xs transition flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{option}</span>
                            {quizSubmitted && optIdx === q.correctAnswer && (
                              <CheckCircle2 size={15} className="text-emerald-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="p-3 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                        <Lightbulb size={15} className="text-amber-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="font-bold text-slate-900 dark:text-slate-100 block mb-0.5">Tutor Explanation:</span>
                          {q.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit Quiz Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              {!quizSubmitted ? (
                <button
                  onClick={handleGradeQuiz}
                  disabled={Object.keys(activeQuizAnswers).length !== currentLesson.quiz.length}
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition disabled:opacity-40 shadow-sm"
                >
                  Verify Answers & Complete Lesson
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={resetQuiz}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition"
                  >
                    Retry Quiz
                  </button>
                  {isCompleted ? (
                    (() => {
                      const next = LESSONS.find(l => l.moduleIndex === currentLesson.moduleIndex + 1);
                      return next ? (
                        <button
                          onClick={() => {
                            setSelectedLessonId(next.id);
                            resetQuiz();
                          }}
                          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                        >
                          <span>Next Lesson</span>
                          <ChevronRight size={14} />
                        </button>
                      ) : null;
                    })()
                  ) : (
                    <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                      Answer all questions correctly to unlock the next module.
                    </span>
                  )}
                </div>
              )}

              {isCompleted && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                  <Award size={16} /> Module Mastered
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
