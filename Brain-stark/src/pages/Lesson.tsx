import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Wrench, Play, BookOpen } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { QuizComponent } from "@/components/lesson/QuizComponent";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Lesson {
  id: string;
  title: string;
  content: string;
  youtube_url: string | null;
  tools_required: string[] | null;
  duration_minutes: number;
  order_index: number;
  course_id: string;
  courses: {
    id: string;
    title: string;
  };
}

interface Quiz {
  id: string;
  title: string;
  passing_score: number;
}

export default function LessonPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeNav, setActiveNav] = useState("courses");
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [nextLesson, setNextLesson] = useState<string | null>(null);
  const [prevLesson, setPrevLesson] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchLesson();
  }, [id, user]);

  const fetchLesson = async () => {
    // Fetch lesson with course info
    const { data: lessonData } = await supabase
      .from("lessons")
      .select("*, courses(id, title)")
      .eq("id", id)
      .maybeSingle();

    if (lessonData) {
      setLesson(lessonData);

      // Fetch adjacent lessons
      const { data: allLessons } = await supabase
        .from("lessons")
        .select("id, order_index")
        .eq("course_id", lessonData.course_id)
        .order("order_index");

      if (allLessons) {
        const currentIndex = allLessons.findIndex((l) => l.id === id);
        if (currentIndex > 0) setPrevLesson(allLessons[currentIndex - 1].id);
        if (currentIndex < allLessons.length - 1) setNextLesson(allLessons[currentIndex + 1].id);
      }

      // Fetch quiz if exists
      const { data: quizData } = await supabase
        .from("quizzes")
        .select("*")
        .eq("lesson_id", id)
        .maybeSingle();

      if (quizData) setQuiz(quizData);

      // Check if user has completed this lesson
      if (user) {
        const { data: progress } = await supabase
          .from("user_progress")
          .select("completed")
          .eq("user_id", user.id)
          .eq("lesson_id", id)
          .maybeSingle();

        if (progress) setIsCompleted(progress.completed);
      }
    }

    setLoading(false);
  };

  const getYouTubeEmbedUrl = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
  };

  const markAsComplete = async () => {
    if (!user || !lesson) {
      toast({
        title: "Sign in required",
        description: "Please sign in to track your progress.",
        variant: "destructive",
      });
      return;
    }

    const { error } = await supabase.from("user_progress").upsert({
      user_id: user.id,
      lesson_id: lesson.id,
      completed: true,
      completed_at: new Date().toISOString(),
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update progress.",
        variant: "destructive",
      });
    } else {
      setIsCompleted(true);
      toast({
        title: "Lesson completed! 🎉",
        description: "Keep up the great work!",
      });
    }
  };

  const handleQuizComplete = async (score: number, passed: boolean) => {
    setShowQuiz(false);
    
    if (passed) {
      await markAsComplete();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <div className="hidden md:block">
          <Sidebar activeItem={activeNav} onNavigate={setActiveNav} />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <div className="hidden md:block">
          <Sidebar activeItem={activeNav} onNavigate={setActiveNav} />
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <BookOpen className="w-12 md:w-16 h-12 md:h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-lg md:text-xl font-semibold">Lesson not found</h2>
            <Button onClick={() => navigate("/courses")} className="mt-4" size="sm">
              Back to Courses
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (showQuiz && quiz) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <div className="hidden md:block">
          <Sidebar activeItem={activeNav} onNavigate={setActiveNav} />
        </div>
        <div className="flex-1 p-4 md:p-6">
          <QuizComponent
            quizId={quiz.id}
            passingScore={quiz.passing_score}
            onComplete={handleQuizComplete}
            onBack={() => setShowQuiz(false)}
          />
        </div>
      </div>
    );
  }

  const embedUrl = lesson.youtube_url ? getYouTubeEmbedUrl(lesson.youtube_url) : null;

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar activeItem={activeNav} onNavigate={(item) => {
          setActiveNav(item);
          if (item === "home") navigate("/");
          if (item === "courses") navigate("/courses");
          if (item === "profile") navigate("/profile");
          if (item === "dashboard") navigate("/analytics");
        }} />
      </div>

      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/course/${lesson.course_id}`)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <span className="font-medium text-sm truncate flex-1 text-center px-2">{lesson.courses.title}</span>
          <ThemeToggle />
        </header>

        <main className="flex-1 p-4 md:p-6 space-y-4 md:space-y-6 animate-fade-in max-w-4xl mx-auto w-full">
          {/* Navigation - Desktop only */}
          <div className="hidden md:flex items-center justify-between">
            <button
              onClick={() => navigate(`/course/${lesson.course_id}`)}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>{lesson.courses.title}</span>
            </button>
            
            {isCompleted && (
              <Badge className="bg-accent text-accent-foreground">
                <CheckCircle2 className="w-4 h-4 mr-1" />
                Completed
              </Badge>
            )}
          </div>

          {/* Mobile Completed Badge */}
          {isCompleted && (
            <div className="md:hidden">
              <Badge className="bg-accent text-accent-foreground">
                <CheckCircle2 className="w-4 h-4 mr-1" />
                Completed
              </Badge>
            </div>
          )}

          {/* Lesson Header */}
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              {lesson.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{lesson.duration_minutes} min</span>
              </div>
            </div>
          </div>

          {/* Video Player */}
          {embedUrl && (
            <div className="aspect-video rounded-xl overflow-hidden bg-black">
              <iframe
                src={embedUrl}
                title={lesson.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {/* Lesson Content */}
          <div className="bg-card rounded-xl border border-border p-4 md:p-6">
            <h2 className="font-display text-lg md:text-xl font-semibold text-foreground mb-3 md:mb-4">
              Lesson Overview
            </h2>
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <p className="text-muted-foreground whitespace-pre-wrap text-sm md:text-base">
                {lesson.content}
              </p>
            </div>
          </div>

          {/* Tools Required */}
          {lesson.tools_required && lesson.tools_required.length > 0 && (
            <div className="bg-card rounded-xl border border-border p-4 md:p-6">
              <h2 className="font-display text-lg md:text-xl font-semibold text-foreground mb-3 md:mb-4 flex items-center gap-2">
                <Wrench className="w-4 md:w-5 h-4 md:h-5 text-accent" />
                Tools Required
              </h2>
              <div className="flex flex-wrap gap-2">
                {lesson.tools_required.map((tool, index) => (
                  <Badge key={index} variant="secondary" className="text-xs md:text-sm">
                    {tool}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="bg-card rounded-xl border border-border p-4 md:p-6 space-y-4">
            {quiz && !isCompleted ? (
              <div>
                <h3 className="font-semibold text-foreground mb-2 text-sm md:text-base">Ready to test your knowledge?</h3>
                <p className="text-xs md:text-sm text-muted-foreground mb-4">
                  Complete the quiz to mark this lesson as done. You need {quiz.passing_score}% to pass.
                </p>
                <Button onClick={() => setShowQuiz(true)} className="w-full sm:w-auto" size="sm">
                  <Play className="w-4 h-4 mr-2" />
                  Take Quiz
                </Button>
              </div>
            ) : !isCompleted ? (
              <Button onClick={markAsComplete} className="w-full sm:w-auto" size="sm">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Mark as Complete
              </Button>
            ) : (
              <div className="flex items-center gap-2 text-accent">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-medium text-sm md:text-base">You've completed this lesson!</span>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-border gap-2">
              {prevLesson ? (
                <Button
                  variant="outline"
                  onClick={() => navigate(`/lesson/${prevLesson}`)}
                  size="sm"
                  className="text-xs md:text-sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Previous</span>
                  <span className="sm:hidden">Prev</span>
                </Button>
              ) : (
                <div />
              )}
              
              {nextLesson && (
                <Button onClick={() => navigate(`/lesson/${nextLesson}`)} size="sm" className="text-xs md:text-sm">
                  <span className="hidden sm:inline">Next Lesson</span>
                  <span className="sm:hidden">Next</span>
                  <ArrowRight className="w-4 h-4 ml-1 md:ml-2" />
                </Button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
