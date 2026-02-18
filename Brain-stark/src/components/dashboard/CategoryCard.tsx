import { Code, Wifi, Film, LucideIcon } from "lucide-react";

interface CategoryCardProps {
  title: string;
  coursesCount: number;
  icon?: LucideIcon;
  onClick?: () => void;
}

const iconMap: Record<string, LucideIcon> = {
  "software": Code,
  "networking": Wifi,
  "multimedia": Film,
};

export function CategoryCard({ title, coursesCount, icon, onClick }: CategoryCardProps) {
  const IconComponent = icon || iconMap[title.toLowerCase().split(" ")[0]] || Code;

  return (
    <button 
      onClick={onClick}
      className="category-card w-full text-left group"
    >
      <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
        <IconComponent className="w-7 h-7 text-accent group-hover:text-accent-foreground transition-colors" />
      </div>
      
      <h3 className="font-display font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-accent font-medium">{coursesCount} Courses Available</p>
    </button>
  );
}
