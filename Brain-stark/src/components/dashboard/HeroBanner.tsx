import { Play, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function HeroBanner() {
  const navigate = useNavigate();

  return (
    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-primary to-accent p-8 text-primary-foreground">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 right-20 w-64 h-64 bg-white rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-20 w-48 h-48 bg-white rounded-full blur-2xl" />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8">
        {/* Left Content */}
        <div className="flex-1 space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm">
            <Zap className="w-4 h-4" />
            <span>Personalized for you</span>
          </div>
          
          <h2 className="font-display text-3xl lg:text-4xl font-bold leading-tight">
            Master New Skills<br />
            <span className="opacity-90">From Zero to Expert</span>
          </h2>
          
          <p className="text-primary-foreground/80 max-w-md">
            Your personalized learning journey starts here. Choose your path, set your goals, and watch your skills grow.
          </p>
          
          <div className="flex gap-3 pt-2">
            <Button 
              size="lg"
              className="bg-white text-primary hover:bg-white/90 font-semibold"
              onClick={() => navigate("/courses")}
            >
              <Play className="w-5 h-5 mr-2" />
              Start Learning
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10 bg-transparent"
              onClick={() => navigate("/courses")}
            >
              Browse Courses
            </Button>
          </div>
        </div>

        {/* Right Visual */}
        <div className="hidden lg:block w-80 h-48 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20 p-4">
          <div className="space-y-3">
            <div className="h-3 bg-white/30 rounded w-3/4" />
            <div className="h-3 bg-white/20 rounded w-1/2" />
            <div className="h-3 bg-white/20 rounded w-2/3" />
          </div>
          <div className="mt-6 flex gap-2">
            <div className="w-16 h-16 bg-white/20 rounded-lg" />
            <div className="w-16 h-16 bg-white/30 rounded-lg" />
            <div className="w-16 h-16 bg-white/20 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
