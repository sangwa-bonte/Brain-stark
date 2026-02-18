import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Filter, Clock, BookOpen, ChevronRight, ArrowLeft } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { SearchHeader } from "@/components/dashboard/SearchHeader";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  duration_hours: number;
  thumbnail_url: string | null;
  category_id: string;
  categories?: Category;
}

export default function Courses() {
  const [activeNav, setActiveNav] = useState("courses");
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [coursesRes, categoriesRes] = await Promise.all([
      supabase
        .from("courses")
        .select("*, categories(*)")
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*"),
    ]);

    if (coursesRes.data) setCourses(coursesRes.data);
    if (categoriesRes.data) setCategories(categoriesRes.data);
    setLoading(false);
  };

  const filteredCourses = courses.filter((course) => {
    const matchesCategory = !selectedCategory || course.category_id === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar activeItem={activeNav} onNavigate={(item) => {
          setActiveNav(item);
          if (item === "home") navigate("/");
          if (item === "profile") navigate("/profile");
          if (item === "dashboard") navigate("/analytics");
        }} />
      </div>

      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center gap-3 md:gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="md:hidden">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 md:w-5 h-4 md:h-5 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 md:pl-10 h-9 md:h-11 text-sm md:text-base"
              />
            </div>
            <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
              <Filter className="w-5 h-5" />
              <span className="text-sm font-medium">{filteredCourses.length} courses</span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in">
          {/* Category Filters */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4">
              Browse by Category
            </h2>
            <div className="flex flex-wrap gap-2 md:gap-3">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium transition-all ${
                  !selectedCategory
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium transition-all ${
                    selectedCategory === category.id
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {category.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </section>

          {/* Courses Grid */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
              {selectedCategory
                ? categories.find((c) => c.id === selectedCategory)?.name
                : "All Courses"}
            </h2>
            
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-card rounded-xl border border-border p-4 md:p-6 animate-pulse">
                    <div className="h-24 md:h-32 bg-muted rounded-lg mb-4" />
                    <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 md:w-16 h-12 md:h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-display text-lg md:text-xl font-semibold text-foreground mb-2">
                  No courses found
                </h3>
                <p className="text-muted-foreground text-sm md:text-base">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredCourses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => navigate(`/course/${course.id}`)}
                    className="bg-card rounded-xl border border-border p-4 md:p-6 text-left hover:border-accent hover:shadow-lg transition-all group"
                  >
                    <div className="h-24 md:h-32 bg-gradient-to-br from-accent/20 to-accent/5 rounded-lg mb-4 flex items-center justify-center">
                      <BookOpen className="w-10 md:w-12 h-10 md:h-12 text-accent" />
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2 md:mb-3">
                      <Badge variant="outline" className={getDifficultyColor(course.difficulty) + " text-xs"}>
                        {course.difficulty}
                      </Badge>
                      {course.categories && (
                        <Badge variant="secondary" className="text-xs">
                          {course.categories.name.split(" ")[0]}
                        </Badge>
                      )}
                    </div>
                    
                    <h3 className="font-display font-semibold text-sm md:text-base text-foreground mb-2 group-hover:text-accent transition-colors">
                      {course.title}
                    </h3>
                    
                    <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 mb-3 md:mb-4">
                      {course.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs md:text-sm text-muted-foreground">
                        <Clock className="w-3 md:w-4 h-3 md:h-4" />
                        <span>{course.duration_hours}h</span>
                      </div>
                      <ChevronRight className="w-4 md:w-5 h-4 md:h-5 text-muted-foreground group-hover:text-accent group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
