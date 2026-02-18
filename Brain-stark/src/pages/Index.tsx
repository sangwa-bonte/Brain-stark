import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { SearchHeader } from "@/components/dashboard/SearchHeader";
import { QuoteCard } from "@/components/dashboard/QuoteCard";
import { TopicCard } from "@/components/dashboard/TopicCard";
import { HeroBanner } from "@/components/dashboard/HeroBanner";
import { CategoryCard } from "@/components/dashboard/CategoryCard";
import { CourseProgressCard } from "@/components/dashboard/CourseProgressCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Category {
  id: string;
  name: string;
  description: string;
  courseCount?: number;
}

interface CourseProgress {
  id: string;
  title: string;
  progress: number;
  lastAccessed: string;
}

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeNav, setActiveNav] = useState("home");
  const [categories, setCategories] = useState<Category[]>([]);
  const [continueLearning, setContinueLearning] = useState<CourseProgress[]>([]);

  useEffect(() => {
    fetchCategories();
    if (user) fetchUserProgress();
  }, [user]);

  const fetchCategories = async () => {
    const { data: cats } = await supabase.from("categories").select("*");
    if (cats) {
      // Get course counts for each category
      const categoriesWithCounts = await Promise.all(
        cats.map(async (cat) => {
          const { count } = await supabase
            .from("courses")
            .select("*", { count: "exact", head: true })
            .eq("category_id", cat.id);
          return { ...cat, courseCount: count || 0 };
        })
      );
      setCategories(categoriesWithCounts);
    }
  };

  const fetchUserProgress = async () => {
    if (!user) return;
    
    const { data: progress } = await supabase
      .from("user_progress")
      .select("*, lessons(title, course_id, courses(title))")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(4);

    if (progress) {
      // Group by course and calculate progress
      const courseMap = new Map<string, { title: string; completed: number; total: number; lastAccessed: string }>();
      
      for (const p of progress) {
        const courseId = p.lessons?.course_id;
        const courseTitle = p.lessons?.courses?.title;
        if (!courseId || !courseTitle) continue;
        
        if (!courseMap.has(courseId)) {
          courseMap.set(courseId, {
            title: courseTitle,
            completed: p.completed ? 1 : 0,
            total: 1,
            lastAccessed: p.updated_at,
          });
        } else {
          const existing = courseMap.get(courseId)!;
          existing.completed += p.completed ? 1 : 0;
          existing.total += 1;
        }
      }

      setContinueLearning(
        Array.from(courseMap.entries()).map(([id, data]) => ({
          id,
          title: data.title,
          progress: Math.round((data.completed / data.total) * 100),
          lastAccessed: getTimeAgo(data.lastAccessed),
        }))
      );
    }
  };

  const getTimeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  const handleNavigation = (item: string) => {
    setActiveNav(item);
    if (item === "courses") navigate("/courses");
    if (item === "profile") navigate("/profile");
    if (item === "dashboard") navigate("/analytics");
    if (item === "rewards") navigate("/rewards");
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar - hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar activeItem={activeNav} onNavigate={handleNavigation} />
      </div>
      
      <div className="flex-1 flex flex-col">
        <SearchHeader />
        
        <main className="flex-1 p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in">
          {/* Top Row - Quote & Topic */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <QuoteCard />
            <TopicCard />
          </div>

          {/* Hero Banner */}
          <HeroBanner />

          {/* Browse Categories */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
              Browse Categories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  title={category.name}
                  coursesCount={category.courseCount || 0}
                  onClick={() => navigate("/courses")}
                />
              ))}
            </div>
          </section>

          {/* Continue Learning */}
          {continueLearning.length > 0 && (
            <section>
              <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
                Continue Learning
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {continueLearning.map((course) => (
                  <CourseProgressCard
                    key={course.id}
                    title={course.title}
                    progress={course.progress}
                    lastAccessed={course.lastAccessed}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Show placeholder for non-logged in users */}
          {!user && (
            <section>
              <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
                Start Your Journey
              </h2>
              <div className="bg-card rounded-xl border border-border p-6 md:p-8 text-center">
                <p className="text-muted-foreground mb-4 text-sm md:text-base">
                  Sign in to track your learning progress and unlock personalized recommendations
                </p>
                <button
                  onClick={() => navigate("/auth")}
                  className="px-6 py-3 bg-accent text-accent-foreground rounded-lg font-semibold hover:bg-accent/90 transition-colors"
                >
                  Get Started
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default Index;
