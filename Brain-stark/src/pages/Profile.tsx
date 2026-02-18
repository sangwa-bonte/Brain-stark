import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  User, 
  Trophy, 
  Flame, 
  Star, 
  BookOpen, 
  Clock, 
  Target,
  Award,
  Zap,
  Crown,
  LogOut,
  ArrowLeft
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";

interface Profile {
  display_name: string;
  avatar_url: string | null;
  goal: string | null;
  level: string;
  streak: number;
  total_points: number;
  created_at: string;
}

interface UserBadge {
  id: string;
  earned_at: string;
  badges: {
    name: string;
    description: string;
    icon: string;
  };
}

interface LessonProgress {
  id: string;
  completed_at: string;
  lessons: {
    title: string;
    courses: {
      title: string;
    };
  };
}

const iconMap: Record<string, React.ReactNode> = {
  star: <Star className="w-6 h-6" />,
  zap: <Zap className="w-6 h-6" />,
  award: <Award className="w-6 h-6" />,
  trophy: <Trophy className="w-6 h-6" />,
  flame: <Flame className="w-6 h-6" />,
  crown: <Crown className="w-6 h-6" />,
};

export default function Profile() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [activeNav, setActiveNav] = useState("profile");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [allBadges, setAllBadges] = useState<any[]>([]);
  const [recentProgress, setRecentProgress] = useState<LessonProgress[]>([]);
  const [stats, setStats] = useState({ lessonsCompleted: 0, coursesInProgress: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchProfileData();
  }, [user]);

  const fetchProfileData = async () => {
    if (!user) return;

    // Fetch all data in parallel
    const [profileRes, userBadgesRes, allBadgesRes, progressRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("user_badges")
        .select("*, badges(*)")
        .eq("user_id", user.id)
        .order("earned_at", { ascending: false }),
      supabase.from("badges").select("*").order("points_required"),
      supabase
        .from("user_progress")
        .select("*, lessons(title, courses(title))")
        .eq("user_id", user.id)
        .eq("completed", true)
        .order("completed_at", { ascending: false })
        .limit(10),
    ]);

    if (profileRes.data) setProfile(profileRes.data);
    if (userBadgesRes.data) setBadges(userBadgesRes.data);
    if (allBadgesRes.data) setAllBadges(allBadgesRes.data);
    if (progressRes.data) {
      setRecentProgress(progressRes.data);
      setStats((prev) => ({ ...prev, lessonsCompleted: progressRes.data.length }));
    }

    // Get courses in progress count
    const { count } = await supabase
      .from("user_progress")
      .select("lessons(course_id)", { count: "exact", head: true })
      .eq("user_id", user.id);

    if (count) setStats((prev) => ({ ...prev, coursesInProgress: count }));

    setLoading(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const getLevelProgress = () => {
    if (!profile) return 0;
    const points = profile.total_points;
    if (points >= 5000) return 100;
    if (points >= 2000) return 66 + ((points - 2000) / 3000) * 34;
    if (points >= 500) return 33 + ((points - 500) / 1500) * 33;
    return (points / 500) * 33;
  };

  const earnedBadgeIds = new Set(badges.map((b) => b.badges.name));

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

  if (!profile) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <div className="hidden md:block">
          <Sidebar activeItem={activeNav} onNavigate={setActiveNav} />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <User className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold">Profile not found</h2>
            <Button onClick={() => navigate("/auth")} className="mt-4">
              Sign In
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
          if (item === "dashboard") navigate("/analytics");
          if (item === "rewards") navigate("/rewards");
        }} />
      </div>

      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-display font-bold">Profile</h1>
          <ThemeToggle />
        </header>

        <main className="flex-1 p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in">
          {/* Profile Header */}
          <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-6">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.display_name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-10 md:w-12 h-10 md:h-12 text-accent" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2 truncate">
                  {profile.display_name}
                </h1>
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-3 md:mb-4">
                  <Badge variant="secondary" className="capitalize text-xs">
                    {profile.level}
                  </Badge>
                  {profile.goal && (
                    <Badge variant="outline" className="capitalize text-xs">
                      Goal: {profile.goal}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 md:gap-6 text-xs md:text-sm">
                  <div className="flex items-center gap-1 md:gap-2">
                    <Flame className="w-4 md:w-5 h-4 md:h-5 text-orange-500" />
                    <span className="font-semibold text-foreground">{profile.streak}</span>
                    <span className="text-muted-foreground hidden sm:inline">day streak</span>
                  </div>
                  <div className="flex items-center gap-1 md:gap-2">
                    <Star className="w-4 md:w-5 h-4 md:h-5 text-yellow-500" />
                    <span className="font-semibold text-foreground">{profile.total_points}</span>
                    <span className="text-muted-foreground hidden sm:inline">points</span>
                  </div>
                </div>
              </div>

              <Button variant="outline" onClick={handleSignOut} className="text-xs md:text-sm">
                <LogOut className="w-4 h-4 mr-1 md:mr-2" />
                <span className="hidden sm:inline">Sign Out</span>
                <span className="sm:hidden">Out</span>
              </Button>
            </div>

            {/* Level Progress */}
            <div className="mt-6 md:mt-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs md:text-sm text-muted-foreground">Skill Level Progress</span>
                <span className="text-xs md:text-sm font-medium text-accent capitalize">{profile.level}</span>
              </div>
              <Progress value={getLevelProgress()} className="h-2 md:h-3" />
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>Beginner</span>
                <span>Intermediate</span>
                <span>Advanced</span>
                <span>Expert</span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <div className="bg-card rounded-xl border border-border p-4 md:p-5">
              <div className="flex items-center gap-2 md:gap-3 mb-2">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <BookOpen className="w-4 md:w-5 h-4 md:h-5 text-accent" />
                </div>
                <span className="text-xl md:text-2xl font-bold text-foreground">{stats.lessonsCompleted}</span>
              </div>
              <span className="text-xs md:text-sm text-muted-foreground">Lessons</span>
            </div>

            <div className="bg-card rounded-xl border border-border p-4 md:p-5">
              <div className="flex items-center gap-2 md:gap-3 mb-2">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <Flame className="w-4 md:w-5 h-4 md:h-5 text-orange-500" />
                </div>
                <span className="text-xl md:text-2xl font-bold text-foreground">{profile.streak}</span>
              </div>
              <span className="text-xs md:text-sm text-muted-foreground">Streak</span>
            </div>

            <div className="bg-card rounded-xl border border-border p-4 md:p-5">
              <div className="flex items-center gap-2 md:gap-3 mb-2">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Trophy className="w-4 md:w-5 h-4 md:h-5 text-yellow-500" />
                </div>
                <span className="text-xl md:text-2xl font-bold text-foreground">{badges.length}</span>
              </div>
              <span className="text-xs md:text-sm text-muted-foreground">Badges</span>
            </div>

            <div className="bg-card rounded-xl border border-border p-4 md:p-5">
              <div className="flex items-center gap-2 md:gap-3 mb-2">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Target className="w-4 md:w-5 h-4 md:h-5 text-purple-500" />
                </div>
                <span className="text-xl md:text-2xl font-bold text-foreground">{profile.total_points}</span>
              </div>
              <span className="text-xs md:text-sm text-muted-foreground">Points</span>
            </div>
          </div>

          {/* Badges Section */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
              Badges
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
              {allBadges.map((badge) => {
                const isEarned = earnedBadgeIds.has(badge.name);
                return (
                  <div
                    key={badge.id}
                    className={`bg-card rounded-xl border border-border p-3 md:p-4 text-center transition-all ${
                      isEarned ? "border-accent" : "opacity-50"
                    }`}
                  >
                    <div className={`w-10 h-10 md:w-14 md:h-14 rounded-full mx-auto mb-2 md:mb-3 flex items-center justify-center ${
                      isEarned ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                    }`}>
                      {iconMap[badge.icon] || <Award className="w-5 md:w-6 h-5 md:h-6" />}
                    </div>
                    <h3 className="font-semibold text-xs md:text-sm text-foreground mb-1 truncate">{badge.name}</h3>
                    <p className="text-xs text-muted-foreground hidden md:block">{badge.description}</p>
                    {!isEarned && (
                      <p className="text-xs text-accent mt-1 md:mt-2">{badge.points_required} pts</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Learning History */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6">
              Recent Activity
            </h2>
            {recentProgress.length === 0 ? (
              <div className="bg-card rounded-xl border border-border p-6 md:p-8 text-center">
                <Clock className="w-10 md:w-12 h-10 md:h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2 text-sm md:text-base">No activity yet</h3>
                <p className="text-xs md:text-sm text-muted-foreground mb-4">
                  Start learning to see your progress here
                </p>
                <Button onClick={() => navigate("/courses")} size="sm">Browse Courses</Button>
              </div>
            ) : (
              <div className="space-y-2 md:space-y-3">
                {recentProgress.map((progress) => (
                  <div
                    key={progress.id}
                    className="bg-card rounded-xl border border-border p-3 md:p-4 flex items-center gap-3 md:gap-4"
                  >
                    <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-4 md:w-5 h-4 md:h-5 text-accent-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate text-sm md:text-base">
                        {progress.lessons.title}
                      </h3>
                      <p className="text-xs md:text-sm text-muted-foreground truncate">
                        {progress.lessons.courses.title}
                      </p>
                    </div>
                    <div className="text-xs md:text-sm text-muted-foreground hidden sm:block">
                      {new Date(progress.completed_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
