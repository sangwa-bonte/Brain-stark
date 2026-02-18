import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Target, 
  Trophy,
  BookOpen,
  ArrowLeft,
  Flame,
  Star
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface WeeklyStats {
  day: string;
  lessons: number;
}

interface RecommendedCourse {
  id: string;
  title: string;
  difficulty: string;
  category: string;
}

export default function Analytics() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeNav, setActiveNav] = useState("dashboard");
  const [stats, setStats] = useState({
    totalLessons: 0,
    completedLessons: 0,
    totalPoints: 0,
    streak: 0,
    weeklyGoal: 5,
    weeklyProgress: 0,
  });
  const [weeklyData, setWeeklyData] = useState<WeeklyStats[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendedCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchAnalytics = async () => {
    if (!user) return;

    try {
      // Fetch user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      // Fetch user progress
      const { data: progress } = await supabase
        .from("user_progress")
        .select("*, lessons(title, course_id)")
        .eq("user_id", user.id);

      const completedCount = progress?.filter((p) => p.completed).length || 0;
      
      // Calculate weekly progress (lessons completed this week)
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weeklyProgress = progress?.filter((p) => 
        p.completed && new Date(p.completed_at!) >= weekStart
      ).length || 0;

      // Generate weekly data (mock for visualization)
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const today = new Date().getDay();
      const mockWeekly = days.map((day, i) => ({
        day,
        lessons: i <= today ? Math.floor(Math.random() * 3) + (i === today ? weeklyProgress : 0) : 0,
      }));

      setStats({
        totalLessons: progress?.length || 0,
        completedLessons: completedCount,
        totalPoints: profile?.total_points || 0,
        streak: profile?.streak || 0,
        weeklyGoal: 5,
        weeklyProgress,
      });
      setWeeklyData(mockWeekly);

      // Fetch recommended courses (courses user hasn't started)
      const userCourseIds = [...new Set(progress?.map((p) => p.lessons?.course_id).filter(Boolean))];
      const { data: courses } = await supabase
        .from("courses")
        .select("id, title, difficulty, categories(name)")
        .eq("is_published", true)
        .limit(3);

      if (courses) {
        setRecommendations(
          courses
            .filter((c) => !userCourseIds.includes(c.id))
            .map((c) => ({
              id: c.id,
              title: c.title,
              difficulty: c.difficulty || "beginner",
              category: (c.categories as any)?.name || "General",
            }))
        );
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (item: string) => {
    setActiveNav(item);
    if (item === "home") navigate("/");
    if (item === "courses") navigate("/courses");
    if (item === "profile") navigate("/profile");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-foreground mb-4">Sign in to view analytics</h2>
          <button
            onClick={() => navigate("/auth")}
            className="px-6 py-3 bg-accent text-accent-foreground rounded-lg font-semibold hover:bg-accent/90 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar activeItem={activeNav} onNavigate={handleNavigation} />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-display text-xl font-bold">Learning Analytics</h1>
          </div>
          <ThemeToggle />
        </header>
        
        <main className="flex-1 p-4 md:p-6 space-y-6 animate-fade-in overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                  icon={BookOpen}
                  label="Lessons Completed"
                  value={stats.completedLessons}
                  total={stats.totalLessons || undefined}
                  color="accent"
                />
                <StatCard
                  icon={Star}
                  label="Total Points"
                  value={stats.totalPoints}
                  color="yellow"
                />
                <StatCard
                  icon={Flame}
                  label="Day Streak"
                  value={stats.streak}
                  suffix="days"
                  color="orange"
                />
                <StatCard
                  icon={Trophy}
                  label="Weekly Goal"
                  value={stats.weeklyProgress}
                  total={stats.weeklyGoal}
                  color="green"
                />
              </div>

              {/* Weekly Progress */}
              <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-lg font-bold text-foreground">This Week's Activity</h2>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span>{stats.weeklyProgress} / {stats.weeklyGoal} lessons</span>
                  </div>
                </div>
                
                <div className="flex items-end justify-between gap-2 h-32">
                  {weeklyData.map((day, i) => (
                    <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full bg-muted rounded-t-lg relative overflow-hidden" style={{ height: "80px" }}>
                        <div
                          className={cn(
                            "absolute bottom-0 w-full rounded-t-lg transition-all duration-500",
                            day.lessons > 0 ? "bg-accent" : "bg-transparent"
                          )}
                          style={{ height: `${Math.min(day.lessons * 30, 80)}px` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{day.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weekly Goal Progress */}
              <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Target className="w-5 h-5 text-accent" />
                  <h2 className="font-display text-lg font-bold text-foreground">Weekly Goal Progress</h2>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Complete {stats.weeklyGoal} lessons this week</span>
                    <span className="font-semibold text-foreground">
                      {Math.round((stats.weeklyProgress / stats.weeklyGoal) * 100)}%
                    </span>
                  </div>
                  <Progress value={(stats.weeklyProgress / stats.weeklyGoal) * 100} className="h-3" />
                  <p className="text-sm text-muted-foreground">
                    {stats.weeklyProgress >= stats.weeklyGoal 
                      ? "🎉 Congratulations! You've reached your weekly goal!"
                      : `${stats.weeklyGoal - stats.weeklyProgress} more lessons to reach your goal`}
                  </p>
                </div>
              </div>

              {/* Recommended Courses */}
              {recommendations.length > 0 && (
                <div className="bg-card rounded-xl border border-border p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <BarChart3 className="w-5 h-5 text-accent" />
                    <h2 className="font-display text-lg font-bold text-foreground">Recommended For You</h2>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {recommendations.map((course) => (
                      <button
                        key={course.id}
                        onClick={() => navigate(`/course/${course.id}`)}
                        className="text-left p-4 rounded-xl border border-border hover:border-accent transition-colors"
                      >
                        <span className="text-xs font-medium text-accent uppercase">{course.category}</span>
                        <h3 className="font-semibold text-foreground mt-1">{course.title}</h3>
                        <span className="text-xs text-muted-foreground capitalize">{course.difficulty}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number;
  total?: number;
  suffix?: string;
  color: "accent" | "yellow" | "orange" | "green";
}

function StatCard({ icon: Icon, label, value, total, suffix, color }: StatCardProps) {
  const colorClasses = {
    accent: "bg-accent/10 text-accent",
    yellow: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    green: "bg-green-500/10 text-green-600 dark:text-green-400",
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-3", colorClasses[color])}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="space-y-1">
        <p className="text-2xl font-bold text-foreground">
          {value}
          {total && <span className="text-muted-foreground text-lg">/{total}</span>}
          {suffix && <span className="text-muted-foreground text-sm ml-1">{suffix}</span>}
        </p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
