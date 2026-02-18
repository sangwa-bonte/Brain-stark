import { useState, useEffect } from "react";
import { Quote, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const motivationalQuotes = [
  { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
  { text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.", author: "Malcolm X" },
  { text: "The mind is not a vessel to be filled, but a fire to be kindled.", author: "Plutarch" },
  { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
  { text: "The only person who is educated is the one who has learned how to learn and change.", author: "Carl Rogers" },
  { text: "Tell me and I forget. Teach me and I remember. Involve me and I learn.", author: "Benjamin Franklin" },
  { text: "The more that you read, the more things you will know. The more that you learn, the more places you'll go.", author: "Dr. Seuss" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
  { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
  { text: "Education is not preparation for life; education is life itself.", author: "John Dewey" },
  { text: "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice.", author: "Brian Herbert" },
];

export function QuoteCard() {
  const [currentQuote, setCurrentQuote] = useState(motivationalQuotes[0]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getRandomQuote = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
      setCurrentQuote(motivationalQuotes[randomIndex]);
      setIsRefreshing(false);
    }, 300);
  };

  useEffect(() => {
    getRandomQuote();
  }, []);

  return (
    <div className="card-elevated p-6 relative overflow-hidden">
      <div className="absolute top-4 right-4">
        <button 
          onClick={getRandomQuote}
          className="p-2 rounded-full hover:bg-muted transition-colors"
          disabled={isRefreshing}
        >
          <RefreshCw className={cn("w-4 h-4 text-muted-foreground", isRefreshing && "animate-spin")} />
        </button>
      </div>
      
      <div className="flex items-start gap-3 mb-4">
        <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
          <Quote className="w-4 h-4 text-accent" />
        </div>
        <h3 className="font-display font-semibold text-foreground">Quote of the Day</h3>
      </div>

      <div className={cn("transition-opacity duration-300", isRefreshing ? "opacity-0" : "opacity-100")}>
        <p className="text-muted-foreground italic leading-relaxed mb-3">
          "{currentQuote.text}"
        </p>
        <p className="text-sm font-medium text-foreground">— {currentQuote.author}</p>
      </div>
    </div>
  );
}
