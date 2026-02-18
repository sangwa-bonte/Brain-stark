import { Search, Bell, User, LogIn, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Sidebar } from "@/components/layout/Sidebar";
import { useState } from "react";

interface SearchHeaderProps {
  onMobileMenuToggle?: () => void;
}

export function SearchHeader({ onMobileMenuToggle }: SearchHeaderProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigation = (item: string) => {
    setMobileMenuOpen(false);
    if (item === "home") navigate("/");
    if (item === "courses") navigate("/courses");
    if (item === "profile") navigate("/profile");
    if (item === "dashboard") navigate("/analytics");
  };

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border px-4 md:px-6 py-3 md:py-4">
      <div className="flex items-center gap-3 md:gap-4">
        {/* Mobile Menu Button */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="flex-shrink-0">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar activeItem="home" onNavigate={handleNavigation} />
          </SheetContent>
        </Sheet>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 md:w-5 h-4 md:h-5 text-muted-foreground" />
          <Input 
            placeholder="Search courses..." 
            className="pl-9 md:pl-10 h-9 md:h-10 bg-secondary/50 border-0 focus-visible:ring-accent text-sm md:text-base"
          />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1 md:gap-2">
          <ThemeToggle />
          
          {user ? (
            <>
              <Button variant="ghost" size="icon" className="relative hidden sm:flex">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
              </Button>
              
              <button onClick={() => navigate("/profile")} className="flex-shrink-0">
                <Avatar className="w-8 h-8 md:w-10 md:h-10 border-2 border-accent cursor-pointer hover:scale-105 transition-transform">
                  <AvatarFallback className="bg-accent text-accent-foreground font-semibold text-sm">
                    {user.email?.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
                  </AvatarFallback>
                </Avatar>
              </button>
            </>
          ) : (
            <Button onClick={() => navigate("/auth")} size="sm" className="text-xs md:text-sm">
              <LogIn className="w-4 h-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Sign In</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
