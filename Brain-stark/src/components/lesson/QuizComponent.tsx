import { useState, useEffect } from "react";
import { ArrowLeft, CheckCircle2, XCircle, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  order_index: number;
}

interface QuizComponentProps {
  quizId: string;
  passingScore: number;
  onComplete: (score: number, passed: boolean) => void;
  onBack: () => void;
}

export function QuizComponent({ quizId, passingScore, onComplete, onBack }: QuizComponentProps) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Map<string, number>>(new Map());
  const [showResult, setShowResult] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuestions();
  }, [quizId]);

  const fetchQuestions = async () => {
    const { data } = await supabase
      .from("quiz_questions")
      .select("*")
      .eq("quiz_id", quizId)
      .order("order_index");

    if (data) {
      // Parse options if they're stored as JSON string
      const parsedQuestions = data.map((q) => ({
        ...q,
        options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
      }));
      setQuestions(parsedQuestions);
    }
    setLoading(false);
  };

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const handleSelectAnswer = (answerIndex: number) => {
    if (isAnswered) return;
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return;
    
    setIsAnswered(true);
    setAnswers(new Map(answers.set(currentQuestion.id, selectedAnswer)));
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      calculateResults();
    }
  };

  const calculateResults = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (answers.get(q.id) === q.correct_answer) {
        correct++;
      }
    });

    const score = Math.round((correct / questions.length) * 100);
    setShowResult(true);

    // Save quiz result if user is logged in
    if (user) {
      // Could save to a quiz_results table if needed
    }
  };

  const score = showResult
    ? Math.round(
        (Array.from(answers.entries()).filter(
          ([qId, answer]) => questions.find((q) => q.id === qId)?.correct_answer === answer
        ).length /
          questions.length) *
          100
      )
    : 0;

  const passed = score >= passingScore;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-muted-foreground">Loading quiz...</div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No questions available for this quiz.</p>
        <Button onClick={onBack} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="max-w-xl mx-auto animate-fade-in">
        <div className="bg-card rounded-2xl border border-border p-8 text-center">
          <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${
            passed ? "bg-accent" : "bg-destructive/10"
          }`}>
            {passed ? (
              <Trophy className="w-10 h-10 text-accent-foreground" />
            ) : (
              <XCircle className="w-10 h-10 text-destructive" />
            )}
          </div>

          <h2 className="font-display text-3xl font-bold text-foreground mb-2">
            {passed ? "Congratulations! 🎉" : "Keep Learning!"}
          </h2>
          
          <p className="text-muted-foreground mb-6">
            {passed
              ? "You've passed the quiz and completed this lesson!"
              : `You need ${passingScore}% to pass. Review the lesson and try again.`}
          </p>

          <div className="bg-muted rounded-xl p-6 mb-6">
            <div className="text-5xl font-bold text-foreground mb-2">{score}%</div>
            <div className="text-sm text-muted-foreground">
              {Array.from(answers.entries()).filter(
                ([qId, answer]) => questions.find((q) => q.id === qId)?.correct_answer === answer
              ).length}{" "}
              of {questions.length} correct
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={onBack}>
              Back to Lesson
            </Button>
            {passed ? (
              <Button onClick={() => onComplete(score, passed)}>
                Continue
              </Button>
            ) : (
              <Button onClick={() => {
                setCurrentIndex(0);
                setSelectedAnswer(null);
                setAnswers(new Map());
                setIsAnswered(false);
                setShowResult(false);
              }}>
                Try Again
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Lesson</span>
        </button>

        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-sm font-medium text-accent">
            {Math.round(progress)}% complete
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <div className="bg-card rounded-2xl border border-border p-8">
        <h2 className="font-display text-xl font-semibold text-foreground mb-6">
          {currentQuestion.question}
        </h2>

        <div className="space-y-3 mb-8">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrect = currentQuestion.correct_answer === index;
            const showCorrectness = isAnswered;

            let buttonClass = "w-full p-4 rounded-xl border text-left transition-all ";
            
            if (showCorrectness) {
              if (isCorrect) {
                buttonClass += "bg-green-500/10 border-green-500 text-foreground";
              } else if (isSelected && !isCorrect) {
                buttonClass += "bg-red-500/10 border-red-500 text-foreground";
              } else {
                buttonClass += "bg-muted border-border text-muted-foreground";
              }
            } else if (isSelected) {
              buttonClass += "bg-accent/10 border-accent text-foreground";
            } else {
              buttonClass += "bg-card border-border text-foreground hover:border-accent hover:bg-accent/5";
            }

            return (
              <button
                key={index}
                onClick={() => handleSelectAnswer(index)}
                disabled={isAnswered}
                className={buttonClass}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {showCorrectness && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  )}
                  {showCorrectness && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Button */}
        {!isAnswered ? (
          <Button
            onClick={handleSubmitAnswer}
            disabled={selectedAnswer === null}
            className="w-full"
          >
            Submit Answer
          </Button>
        ) : (
          <Button onClick={handleNextQuestion} className="w-full">
            {currentIndex < questions.length - 1 ? "Next Question" : "See Results"}
          </Button>
        )}
      </div>
    </div>
  );
}
