import { Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface CourseProgressCardProps {
  title: string;
  progress: number;
  lastAccessed: string;
  thumbnail?: string;
}

export function CourseProgressCard({ title, progress, lastAccessed }: CourseProgressCardProps) {
  return (
    <div className="card-elevated p-4 group cursor-pointer">
      {/* Thumbnail Placeholder */}
      <div className="w-full aspect-video rounded-lg bg-gradient-to-br from-primary to-accent mb-4 flex items-center justify-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-accent animate-pulse-soft" />
        </div>
        
        {/* Progress overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-black/30 backdrop-blur-sm p-2">
          <Progress value={progress} className="h-1.5" />
        </div>
      </div>

      <h4 className="font-medium text-foreground mb-2 line-clamp-1 group-hover:text-accent transition-colors">
        {title}
      </h4>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{lastAccessed}</span>
        </div>
        <span className="text-sm font-semibold text-accent">{progress}%</span>
      </div>
    </div>
  );
}
