import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Trophy,
  Flame,
  Star,
  Award,
  Zap,
  Crown,
  Lock,
  CheckCircle2,
  ArrowLeft,
  TrendingUp,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";

interface ProfileData {
  display_name: string;
  level: string;
  streak: number;
  total_points: number;
}

interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: string;
  points_required: number;
}

interface UserBadgeData {
  badge_id: string;
  earned_at: string;
}

const XP_LEVELS = [
  { name: "Beginner", minPoints: 0, maxPoints: 499, color: "bg-muted text-muted-foreground" },
  { name: "Intermediate", minPoints: 500, maxPoints: 1999, color: "bg-accent/20 text-accent" },
  { name: "Advanced", minPoints: 2000, maxPoints: 4999, color: "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400" },
  { name: "Expert", minPoints: 5000, maxPoints: Infinity, color: "bg-orange-500/20 text-orange-600 dark:text-orange-400" },
];

const iconMap: Record<string, React.ReactNode> = {
  star: <Star className="w-7 h-7" />,
  zap: <Zap className="w-7 h-7" />,
  award: <Award className="w-7 h-7" />,
  trophy: <Trophy className="w-7 h-7" />,
  flame: <Flame className="w-7 h-7" />,
  crown: <Crown className="w-7 h-7" />,
};

function getCurrentLevel(points: number) {
  for (let i = XP_LEVELS.length - 1; i >= 0; i--) {
    if (points >= XP_LEVELS[i].minPoints) return XP_LEVELS[i];
  }
  return XP_LEVELS[0];
}

function getNextLevel(points: number) {
  for (const level of XP_LEVELS) {
    if (points < level.maxPoints + 1) {
      const idx = XP_LEVELS.indexOf(level);
      return idx < XP_LEVELS.length - 1 ? XP_LEVELS[idx + 1] : null;
    }
  }
  return null;
}

function getLevelProgress(points: number) {
  const current = getCurrentLevel(points);
  const next = getNextLevel(points);
  if (!next) return 100;
  const range = next.minPoints - current.minPoints;
  const progress = points - current.minPoints;
  return Math.round((progress / range) * 100);
}

export default function Rewards() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeNav, setActiveNav] = useState("rewards");
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [allBadges, setAllBadges] = useState<BadgeData[]>([]);
  const [earnedBadgeIds, setEarnedBadgeIds] = useState<Set<string>>(new Set());
  const [earnedDates, setEarnedDates] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    const [profileRes, badgesRes, userBadgesRes] = await Promise.all([
      supabase.from("profiles").select("display_name, level, streak, total_points").eq("user_id", user.id).maybeSingle(),
      supabase.from("badges").select("*").order("points_required"),
      supabase.from("user_badges").select("badge_id, earned_at").eq("user_id", user.id),
    ]);

    if (profileRes.data) setProfile(profileRes.data);
    if (badgesRes.data) setAllBadges(badgesRes.data);
    if (userBadgesRes.data) {
      setEarnedBadgeIds(new Set(userBadgesRes.data.map((b) => b.badge_id)));
      const dates: Record<string, string> = {};
      userBadgesRes.data.forEach((b) => { dates[b.badge_id] = b.earned_at; });
      setEarnedDates(dates);
    }
    setLoading(false);
  };

  const handleNavigation = (item: string) => {
    setActiveNav(item);
    if (item === "home") navigate("/");
    if (item === "courses") navigate("/courses");
    if (item === "dashboard") navigate("/analytics");
    if (item === "profile") navigate("/profile");
    if (item === "rewards") navigate("/rewards");
  };

  const points = profile?.total_points || 0;
  const currentLevel = getCurrentLevel(points);
  const nextLevel = getNextLevel(points);
  const progress = getLevelProgress(points);
  const earnedCount = earnedBadgeIds.size;

  if (loading) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <div className="hidden md:block"><Sidebar activeItem={activeNav} onNavigate={handleNavigation} /></div>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <div className="hidden md:block">
        <Sidebar activeItem={activeNav} onNavigate={handleNavigation} />
      </div>

      <div className="flex-1 flex flex-col">
        <header className="md:hidden sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-display font-bold">Rewards</h1>
          <ThemeToggle />
        </header>

        <main className="flex-1 p-4 md:p-6 space-y-6 md:space-y-8 animate-fade-in">
          {/* XP Level Card */}
          <div className="bg-card rounded-2xl border border-border p-6 md:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">Your Level</h2>
                <p className="text-muted-foreground text-sm mt-1">Keep learning to level up!</p>
              </div>
              <Badge className={`text-sm px-4 py-1.5 ${currentLevel.color} border-0`}>
                {currentLevel.name}
              </Badge>
            </div>

            {/* Level Progress Bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground">{points.toLocaleString()} XP</span>
                {nextLevel && (
                  <span className="text-muted-foreground">{nextLevel.minPoints.toLocaleString()} XP needed</span>
                )}
              </div>
              <Progress value={progress} className="h-3" />
              <div className="flex justify-between">
                {XP_LEVELS.map((level, i) => (
                  <div key={level.name} className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full mb-1 ${
                      points >= level.minPoints ? "bg-accent" : "bg-muted"
                    }`} />
                    <span className={`text-xs ${
                      currentLevel.name === level.name ? "font-bold text-foreground" : "text-muted-foreground"
                    }`}>{level.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-lg font-bold text-foreground">{points.toLocaleString()}</span>
                </div>
                <span className="text-xs text-muted-foreground">Total XP</span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="text-lg font-bold text-foreground">{profile?.streak || 0}</span>
                </div>
                <span className="text-xs text-muted-foreground">Day Streak</span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Trophy className="w-4 h-4 text-accent" />
                  <span className="text-lg font-bold text-foreground">{earnedCount}/{allBadges.length}</span>
                </div>
                <span className="text-xs text-muted-foreground">Badges</span>
              </div>
            </div>
          </div>

          {/* Earned Badges */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-accent" /> Earned Badges ({earnedCount})
            </h2>
            {earnedCount === 0 ? (
              <div className="bg-card rounded-xl border border-border p-8 text-center">
                <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Complete lessons and quizzes to earn your first badge!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {allBadges.filter(b => earnedBadgeIds.has(b.id)).map((badge) => (
                  <div key={badge.id} className="bg-card rounded-xl border-2 border-accent p-4 md:p-5 text-center">
                    <div className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center bg-accent text-accent-foreground">
                      {iconMap[badge.icon] || <Award className="w-7 h-7" />}
                    </div>
                    <h3 className="font-semibold text-sm text-foreground mb-1">{badge.name}</h3>
                    <p className="text-xs text-muted-foreground mb-2">{badge.description}</p>
                    <span className="text-xs text-accent">
                      Earned {new Date(earnedDates[badge.id]).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Locked Badges */}
          <section>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground mb-4 md:mb-6 flex items-center gap-2">
              <Lock className="w-5 h-5 text-muted-foreground" /> Available Badges ({allBadges.length - earnedCount})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {allBadges.filter(b => !earnedBadgeIds.has(b.id)).map((badge) => (
                <div key={badge.id} className="bg-card rounded-xl border border-border p-4 md:p-5 text-center opacity-60 hover:opacity-80 transition-opacity">
                  <div className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center bg-muted text-muted-foreground">
                    {iconMap[badge.icon] || <Award className="w-7 h-7" />}
                  </div>
                  <h3 className="font-semibold text-sm text-foreground mb-1">{badge.name}</h3>
                  <p className="text-xs text-muted-foreground mb-2">{badge.description}</p>
                  <Badge variant="outline" className="text-xs">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {badge.points_required} pts required
                  </Badge>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
