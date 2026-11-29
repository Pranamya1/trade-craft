import React, { useState } from 'react';
import { LESSONS } from '../data/lessons';
import { Lesson, QuizQuestion } from '../types/market';
import { 
  BookOpen, 
  CheckCircle2, 
  HelpCircle, 
  Award, 
  Clock, 
  ChevronRight, 
  ArrowLeft,
  Sparkles,
  Lightbulb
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
    // If all answered correctly, trigger completion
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar Lesson Navigation */}
      <div className="lg:col-span-4 bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-indigo-400" />
            <h2 className="font-bold text-slate-100 text-sm tracking-wide">Structured Curriculum</h2>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            {completedLessonIds.length} / {LESSONS.length} Done
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-4">
          <div 
            className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full transition-all duration-500"
            style={{ width: `${(completedLessonIds.length / LESSONS.length) * 100}%` }}
          />
        </div>

        {/* Lesson List */}
        <div className="space-y-2">
          {LESSONS.map((lesson) => {
            const isDone = completedLessonIds.includes(lesson.id);
            const isSelected = lesson.id === currentLesson.id;

            return (
              <button
                key={lesson.id}
                onClick={() => {
                  setSelectedLessonId(lesson.id);
                  resetQuiz();
                }}
                className={`w-full text-left p-3 rounded-lg border transition flex items-start gap-3 ${
                  isSelected
                    ? 'bg-indigo-600/15 border-indigo-500/50 text-white'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/40 hover:border-slate-700'
                }`}
              >
                <div className="mt-0.5">
                  {isDone ? (
                    <CheckCircle2 size={16} className="text-emerald-400 fill-emerald-950" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                      {lesson.moduleIndex}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5 font-medium">
                    <span>{lesson.category}</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> {lesson.duration}</span>
                  </div>
                  <h4 className="font-semibold text-xs leading-snug line-clamp-1">{lesson.title}</h4>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Lesson Content Area */}
      <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
        {/* Header */}
        <div className="border-b border-slate-800 pb-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Module {currentLesson.moduleIndex}: {currentLesson.category}
            </span>
            {isCompleted && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                <CheckCircle2 size={13} /> Completed
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100">{currentLesson.title}</h1>
          <p className="text-sm text-slate-400 mt-1">{currentLesson.summary}</p>
        </div>

        {/* Key Takeaways Card */}
        <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900/80 border border-indigo-900/40 rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5 mb-2.5">
            <Sparkles size={14} /> Core Educational Principles
          </h3>
          <ul className="space-y-2">
            {currentLesson.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 flex-shrink-0" />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Main Lesson Text / Content */}
        <div className="prose prose-invert prose-sm max-w-none space-y-4 text-slate-300 leading-relaxed font-sans">
          {currentLesson.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return <h3 key={idx} className="text-lg font-bold text-slate-100 mt-4 mb-2">{paragraph.replace('### ', '')}</h3>;
            }
            if (paragraph.startsWith('#### ')) {
              return <h4 key={idx} className="text-sm font-semibold text-indigo-300 mt-3 mb-1">{paragraph.replace('#### ', '')}</h4>;
            }
            return <p key={idx} className="text-slate-300 text-xs sm:text-sm">{paragraph}</p>;
          })}
        </div>

        {/* Interactive Knowledge Check Quiz */}
        {currentLesson.quiz && currentLesson.quiz.length > 0 && (
          <div className="border-t border-slate-800 pt-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <HelpCircle size={18} className="text-amber-400" />
                <span>Knowledge Check & Scenario Assessment</span>
              </h3>
              <span className="text-xs text-slate-500 font-mono">
                {currentLesson.quiz.length} Questions
              </span>
            </div>

            <div className="space-y-6">
              {currentLesson.quiz.map((q, qIndex) => {
                const selectedOpt = activeQuizAnswers[q.id];
                const hasSelected = selectedOpt !== undefined;

                return (
                  <div key={q.id} className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
                    <p className="font-medium text-slate-200 text-sm mb-3">
                      <span className="text-indigo-400 font-bold mr-2">Q{qIndex + 1}.</span>
                      {q.question}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => {
                        let btnStyle = 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700';

                        if (selectedOpt === optIdx) {
                          btnStyle = 'bg-indigo-600/20 border-indigo-500 text-indigo-200 font-medium';
                        }

                        if (quizSubmitted) {
                          if (optIdx === q.correctAnswer) {
                            btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-semibold';
                          } else if (selectedOpt === optIdx) {
                            btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-200';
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
                              <CheckCircle2 size={15} className="text-emerald-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Feedback Explanation */}
                    {quizSubmitted && (
                      <div className="mt-3 p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
                        <Lightbulb size={15} className="text-amber-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="font-bold text-slate-200 block mb-0.5">Tutor Explanation:</span>
                          {q.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit Quiz Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              {!quizSubmitted ? (
                <button
                  onClick={handleGradeQuiz}
                  disabled={Object.keys(activeQuizAnswers).length !== currentLesson.quiz.length}
                  className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs tracking-wide transition disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20"
                >
                  Verify Answers & Complete Lesson
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={resetQuiz}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
                  >
                    Retry Quiz
                  </button>
                  <button
                    onClick={() => {
                      const next = LESSONS.find(l => l.moduleIndex === currentLesson.moduleIndex + 1);
                      if (next) {
                        setSelectedLessonId(next.id);
                        resetQuiz();
                      }
                    }}
                    className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <span>Next Lesson</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}

              {isCompleted && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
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
