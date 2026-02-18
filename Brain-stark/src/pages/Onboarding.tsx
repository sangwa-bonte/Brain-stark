import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Brain, Target, BookOpen, Gamepad2, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const goals = [
  { id: "job", label: "Get Job Ready", description: "Build skills for a career in tech", icon: Target },
  { id: "learn", label: "Learn New Skills", description: "Expand your knowledge base", icon: BookOpen },
  { id: "fun", label: "Just For Fun", description: "Explore and enjoy learning", icon: Gamepad2 },
];

const categories = [
  { id: "software", name: "Software Development", description: "Web, mobile, and application development" },
  { id: "networking", name: "Networking & IT", description: "Networks, security, and infrastructure" },
  { id: "multimedia", name: "Multimedia Production", description: "Video, graphics, and audio production" },
];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          goal: selectedGoal,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);

      if (error) throw error;

      toast({
        title: "Welcome to Brain Stark!",
        description: "Your learning journey begins now.",
      });
      navigate("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4">
            <Brain className="w-10 h-10 text-accent-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">Welcome to Brain Stark</h1>
          <p className="text-muted-foreground mt-2">Let's personalize your learning experience</p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2].map((s) => (
            <div
              key={s}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                s <= step ? "bg-accent w-12" : "bg-muted w-8"
              )}
            />
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-card rounded-2xl border border-border p-8 shadow-lg">
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center">
                <h2 className="font-display text-2xl font-bold text-foreground">What's your main goal?</h2>
                <p className="text-muted-foreground mt-2">This helps us recommend the right courses for you</p>
              </div>

              <div className="grid gap-4">
                {goals.map((goal) => {
                  const Icon = goal.icon;
                  const isSelected = selectedGoal === goal.id;
                  return (
                    <button
                      key={goal.id}
                      onClick={() => setSelectedGoal(goal.id)}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200 text-left",
                        isSelected
                          ? "border-accent bg-accent/10"
                          : "border-border hover:border-accent/50"
                      )}
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center",
                        isSelected ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                      )}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{goal.label}</p>
                        <p className="text-sm text-muted-foreground">{goal.description}</p>
                      </div>
                      {isSelected && (
                        <Check className="w-5 h-5 text-accent" />
                      )}
                    </button>
                  );
                })}
              </div>

              <Button
                onClick={() => setStep(2)}
                disabled={!selectedGoal}
                className="w-full h-12 font-semibold"
              >
                Continue
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center">
                <h2 className="font-display text-2xl font-bold text-foreground">What interests you?</h2>
                <p className="text-muted-foreground mt-2">Select one or more categories</p>
              </div>

              <div className="grid gap-4">
                {categories.map((cat) => {
                  const isSelected = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => toggleCategory(cat.id)}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200 text-left",
                        isSelected
                          ? "border-accent bg-accent/10"
                          : "border-border hover:border-accent/50"
                      )}
                    >
                      <div className={cn(
                        "w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors",
                        isSelected ? "border-accent bg-accent" : "border-muted-foreground"
                      )}>
                        {isSelected && <Check className="w-4 h-4 text-accent-foreground" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{cat.name}</p>
                        <p className="text-sm text-muted-foreground">{cat.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1 h-12"
                >
                  Back
                </Button>
                <Button
                  onClick={handleComplete}
                  disabled={selectedCategories.length === 0 || loading}
                  className="flex-1 h-12 font-semibold"
                >
                  {loading ? "Saving..." : "Start Learning"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Skip option */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/")}
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
