import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, BookOpen, CheckCircle2, Play, Lock } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Lesson {
  id: string;
  title: string;
  duration_minutes: number;
  order_index: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  duration_hours: number;
  categories: {
    name: string;
  } | null;
}

export default function Course() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeNav, setActiveNav] = useState("courses");
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) fetchCourse();
  }, [id, user]);

  const fetchCourse = async () => {
    const [courseRes, lessonsRes] = await Promise.all([
      supabase
        .from("courses")
        .select("*, categories(name)")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("lessons")
        .select("id, title, duration_minutes, order_index")
        .eq("course_id", id)
        .order("order_index"),
    ]);

    if (courseRes.data) setCourse(courseRes.data);
    if (lessonsRes.data) setLessons(lessonsRes.data);

    // Fetch user progress if logged in
    if (user && lessonsRes.data) {
      const { data: progress } = await supabase
        .from("user_progress")
        .select("lesson_id")
        .eq("user_id", user.id)
        .eq("completed", true)
        .in("lesson_id", lessonsRes.data.map((l) => l.id));

      if (progress) {
        setCompletedLessons(new Set(progress.map((p) => p.lesson_id)));
      }
    }

    setLoading(false);
  };

  const progress = lessons.length > 0
    ? (completedLessons.size / lessons.length) * 100
    : 0;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "intermediate":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "advanced":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-muted text-muted-foreground";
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

  if (!course) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <div className="hidden md:block">
          <Sidebar activeItem={activeNav} onNavigate={setActiveNav} />
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <BookOpen className="w-12 md:w-16 h-12 md:h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-lg md:text-xl font-semibold">Course not found</h2>
            <Button onClick={() => navigate("/courses")} className="mt-4" size="sm">
              Back to Courses
            </Button>
          </div>
        </div>
      </div>
    );
  }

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
          <Button variant="ghost" size="icon" onClick={() => navigate("/courses")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <span className="font-medium text-sm truncate flex-1 text-center px-2">Course Details</span>
          <ThemeToggle />
        </header>

        <main className="flex-1 p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in">
          {/* Back Button - Desktop only */}
          <button
            onClick={() => navigate("/courses")}
            className="hidden md:flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Courses</span>
          </button>

          {/* Course Header */}
          <div className="bg-card rounded-2xl border border-border p-5 md:p-8">
            <div className="flex flex-wrap items-start gap-2 mb-3 md:mb-4">
              <Badge variant="outline" className={getDifficultyColor(course.difficulty) + " text-xs"}>
                {course.difficulty}
              </Badge>
              {course.categories && (
                <Badge variant="secondary" className="text-xs">{course.categories.name}</Badge>
              )}
            </div>

            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3 md:mb-4">
              {course.title}
            </h1>
            <p className="text-muted-foreground mb-4 md:mb-6 max-w-2xl text-sm md:text-base">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 md:gap-6 text-xs md:text-sm">
              <div className="flex items-center gap-1 md:gap-2 text-muted-foreground">
                <Clock className="w-4 md:w-5 h-4 md:h-5" />
                <span>{course.duration_hours}h</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2 text-muted-foreground">
                <BookOpen className="w-4 md:w-5 h-4 md:h-5" />
                <span>{lessons.length} lessons</span>
              </div>
              {user && (
                <div className="flex items-center gap-1 md:gap-2 text-muted-foreground">
                  <CheckCircle2 className="w-4 md:w-5 h-4 md:h-5 text-accent" />
                  <span>{completedLessons.size} done</span>
                </div>
              )}
            </div>

            {user && lessons.length > 0 && (
              <div className="mt-4 md:mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs md:text-sm text-muted-foreground">Progress</span>
                  <span className="text-xs md:text-sm font-medium text-accent">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}
          </div>

          {/* Lessons List */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
              Course Content
            </h2>
            <div className="space-y-2 md:space-y-3">
              {lessons.map((lesson, index) => {
                const isCompleted = completedLessons.has(lesson.id);
                const isLocked = !user && index > 0;

                return (
                  <button
                    key={lesson.id}
                    onClick={() => !isLocked && navigate(`/lesson/${lesson.id}`)}
                    disabled={isLocked}
                    className={`w-full bg-card rounded-xl border border-border p-4 md:p-5 text-left flex items-center gap-3 md:gap-4 transition-all ${
                      isLocked
                        ? "opacity-60 cursor-not-allowed"
                        : "hover:border-accent hover:shadow-md"
                    }`}
                  >
                    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isCompleted
                        ? "bg-accent text-accent-foreground"
                        : isLocked
                        ? "bg-muted text-muted-foreground"
                        : "bg-accent/10 text-accent"
                    }`}>
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 md:w-5 h-4 md:h-5" />
                      ) : isLocked ? (
                        <Lock className="w-4 md:w-5 h-4 md:h-5" />
                      ) : (
                        <Play className="w-4 md:w-5 h-4 md:h-5" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate text-sm md:text-base">
                        {index + 1}. {lesson.title}
                      </h3>
                      <p className="text-xs md:text-sm text-muted-foreground">
                        {lesson.duration_minutes} min
                      </p>
                    </div>

                    {isLocked && (
                      <Badge variant="outline" className="text-xs hidden sm:flex">
                        Sign in
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>

            {!user && (
              <div className="mt-4 md:mt-6 p-4 bg-accent/10 rounded-xl border border-accent/20">
                <p className="text-xs md:text-sm text-foreground mb-3">
                  Sign in to track your progress and unlock all lessons
                </p>
                <Button onClick={() => navigate("/auth")} size="sm">
                  Sign In
                </Button>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
