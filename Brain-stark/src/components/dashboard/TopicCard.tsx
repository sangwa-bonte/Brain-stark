import { Lightbulb, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopicCardProps {
  topic?: string;
  category?: string;
}

const dailyTopics = [
  { topic: "React Hooks", category: "Software Development" },
  { topic: "Network Protocols", category: "Networking" },
  { topic: "Video Editing Basics", category: "Multimedia" },
  { topic: "CSS Grid Layout", category: "Software Development" },
  { topic: "Database Design", category: "Software Development" },
];

export function TopicCard({ topic, category }: TopicCardProps) {
  const currentTopic = topic || dailyTopics[Math.floor(Math.random() * dailyTopics.length)];
  const displayTopic = typeof currentTopic === 'string' ? currentTopic : currentTopic.topic;
  const displayCategory = category || (typeof currentTopic === 'object' ? currentTopic.category : 'Development');

  return (
    <div className="brand-gradient rounded-xl p-6 text-primary-foreground relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-5 h-5" />
          <span className="text-sm font-medium opacity-90">Topic of the Day</span>
        </div>
        
        <h3 className="font-display text-xl font-bold mb-1">{displayTopic}</h3>
        <p className="text-sm opacity-80 mb-4">{displayCategory}</p>
        
        <Button 
          variant="secondary" 
          size="sm"
          className="bg-white/20 hover:bg-white/30 text-white border-0"
        >
          Learn More
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
