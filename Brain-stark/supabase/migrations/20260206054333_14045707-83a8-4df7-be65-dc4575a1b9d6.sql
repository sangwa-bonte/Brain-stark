-- Create app roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'tutor', 'student');

-- Create user_roles table for secure role management
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'student',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Create profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    goal TEXT CHECK (goal IN ('job', 'learn', 'fun')),
    level TEXT DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
    streak INTEGER DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create categories table
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create courses table
CREATE TABLE public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    difficulty TEXT DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    duration_hours INTEGER DEFAULT 0,
    thumbnail_url TEXT,
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create lessons table
CREATE TABLE public.lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    youtube_url TEXT,
    tools_required TEXT[],
    order_index INTEGER NOT NULL DEFAULT 0,
    duration_minutes INTEGER DEFAULT 10,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quizzes table
CREATE TABLE public.quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL UNIQUE,
    title TEXT NOT NULL,
    passing_score INTEGER DEFAULT 70,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quiz_questions table
CREATE TABLE public.quiz_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_progress table
CREATE TABLE public.user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    lesson_id UUID REFERENCES public.lessons(id) ON DELETE CASCADE NOT NULL,
    completed BOOLEAN DEFAULT false,
    score INTEGER,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, lesson_id)
);

-- Create badges table
CREATE TABLE public.badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    points_required INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_badges table
CREATE TABLE public.user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    badge_id UUID REFERENCES public.badges(id) ON DELETE CASCADE NOT NULL,
    earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, badge_id)
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles
    FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for profiles
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for categories (public read)
CREATE POLICY "Categories are viewable by everyone" ON public.categories
    FOR SELECT USING (true);

-- RLS Policies for courses (public read)
CREATE POLICY "Published courses are viewable by everyone" ON public.courses
    FOR SELECT USING (is_published = true);

-- RLS Policies for lessons (public read)
CREATE POLICY "Lessons are viewable by everyone" ON public.lessons
    FOR SELECT USING (true);

-- RLS Policies for quizzes (public read)
CREATE POLICY "Quizzes are viewable by everyone" ON public.quizzes
    FOR SELECT USING (true);

-- RLS Policies for quiz_questions (public read)
CREATE POLICY "Quiz questions are viewable by everyone" ON public.quiz_questions
    FOR SELECT USING (true);

-- RLS Policies for user_progress
CREATE POLICY "Users can view their own progress" ON public.user_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress" ON public.user_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" ON public.user_progress
    FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for badges (public read)
CREATE POLICY "Badges are viewable by everyone" ON public.badges
    FOR SELECT USING (true);

-- RLS Policies for user_badges
CREATE POLICY "Users can view their own badges" ON public.user_badges
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own badges" ON public.user_badges
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, display_name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'student');
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to auto-create profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add timestamp triggers
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_courses_updated_at
    BEFORE UPDATE ON public.courses
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_lessons_updated_at
    BEFORE UPDATE ON public.lessons
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at
    BEFORE UPDATE ON public.user_progress
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default categories
INSERT INTO public.categories (name, description, icon) VALUES
    ('Software Development', 'Learn programming languages, web development, and software engineering', 'code'),
    ('Networking & IT', 'Master networking concepts, cybersecurity, and IT infrastructure', 'wifi'),
    ('Multimedia Production', 'Create stunning graphics, videos, and audio content', 'film');

-- Insert default badges
INSERT INTO public.badges (name, description, icon, points_required) VALUES
    ('First Steps', 'Complete your first lesson', 'star', 10),
    ('Quick Learner', 'Complete 5 lessons', 'zap', 50),
    ('Dedicated Student', 'Complete 20 lessons', 'award', 200),
    ('Quiz Master', 'Score 100% on 5 quizzes', 'trophy', 100),
    ('Week Warrior', 'Maintain a 7-day streak', 'flame', 70),
    ('Month Master', 'Maintain a 30-day streak', 'crown', 300);

-- Insert sample courses
INSERT INTO public.courses (title, description, category_id, difficulty, duration_hours) VALUES
    ('Introduction to HTML & CSS', 'Learn the fundamentals of web development with HTML and CSS', (SELECT id FROM public.categories WHERE name = 'Software Development'), 'beginner', 8),
    ('JavaScript Fundamentals', 'Master the basics of JavaScript programming', (SELECT id FROM public.categories WHERE name = 'Software Development'), 'beginner', 12),
    ('Python for Beginners', 'Start your programming journey with Python', (SELECT id FROM public.categories WHERE name = 'Software Development'), 'beginner', 10),
    ('React.js Essentials', 'Build modern web apps with React', (SELECT id FROM public.categories WHERE name = 'Software Development'), 'intermediate', 15),
    ('Network Fundamentals', 'Understand how computer networks work', (SELECT id FROM public.categories WHERE name = 'Networking & IT'), 'beginner', 6),
    ('Cybersecurity Basics', 'Learn essential security concepts', (SELECT id FROM public.categories WHERE name = 'Networking & IT'), 'beginner', 8),
    ('Cloud Computing with AWS', 'Get started with Amazon Web Services', (SELECT id FROM public.categories WHERE name = 'Networking & IT'), 'intermediate', 14),
    ('Photoshop Masterclass', 'Create stunning graphics with Adobe Photoshop', (SELECT id FROM public.categories WHERE name = 'Multimedia Production'), 'beginner', 10),
    ('Video Editing with Premiere Pro', 'Edit professional videos', (SELECT id FROM public.categories WHERE name = 'Multimedia Production'), 'beginner', 12),
    ('UI/UX Design Principles', 'Design beautiful user interfaces', (SELECT id FROM public.categories WHERE name = 'Multimedia Production'), 'intermediate', 8);

-- Insert sample lessons for HTML & CSS course
INSERT INTO public.lessons (course_id, title, content, youtube_url, tools_required, order_index, duration_minutes) VALUES
    ((SELECT id FROM public.courses WHERE title = 'Introduction to HTML & CSS'), 'What is HTML?', 'HTML (HyperText Markup Language) is the standard markup language for creating web pages. It describes the structure of a web page and consists of a series of elements that tell the browser how to display content.', 'https://www.youtube.com/watch?v=qz0aGYrrlhU', ARRAY['Web Browser', 'Text Editor (VS Code)'], 1, 15),
    ((SELECT id FROM public.courses WHERE title = 'Introduction to HTML & CSS'), 'Basic HTML Structure', 'Every HTML document has a basic structure that includes DOCTYPE, html, head, and body elements. Understanding this structure is fundamental to web development.', 'https://www.youtube.com/watch?v=UB1O30fR-EE', ARRAY['Web Browser', 'VS Code'], 2, 20),
    ((SELECT id FROM public.courses WHERE title = 'Introduction to HTML & CSS'), 'HTML Tags and Elements', 'Learn about common HTML tags like headings, paragraphs, links, images, and lists. These are the building blocks of every web page.', 'https://www.youtube.com/watch?v=salY_Sm6mv4', ARRAY['Web Browser', 'VS Code'], 3, 25),
    ((SELECT id FROM public.courses WHERE title = 'Introduction to HTML & CSS'), 'Introduction to CSS', 'CSS (Cascading Style Sheets) is used to style and layout web pages. Learn how to add colors, fonts, and spacing to your HTML.', 'https://www.youtube.com/watch?v=1PnVor36_40', ARRAY['Web Browser', 'VS Code'], 4, 20);

-- Insert quizzes for the lessons
INSERT INTO public.quizzes (lesson_id, title, passing_score) VALUES
    ((SELECT id FROM public.lessons WHERE title = 'What is HTML?'), 'HTML Basics Quiz', 70);

-- Insert quiz questions
INSERT INTO public.quiz_questions (quiz_id, question, options, correct_answer, order_index) VALUES
    ((SELECT id FROM public.quizzes WHERE title = 'HTML Basics Quiz'), 'What does HTML stand for?', '["HyperText Markup Language", "HighText Machine Language", "HyperTool Markup Language", "HomeText Markup Language"]', 0, 1),
    ((SELECT id FROM public.quizzes WHERE title = 'HTML Basics Quiz'), 'Which tag is used for the largest heading?', '["<h6>", "<heading>", "<h1>", "<head>"]', 2, 2),
    ((SELECT id FROM public.quizzes WHERE title = 'HTML Basics Quiz'), 'HTML is used for:', '["Styling web pages", "Structure and content", "Server-side logic", "Database management"]', 1, 3),
    ((SELECT id FROM public.quizzes WHERE title = 'HTML Basics Quiz'), 'Which element contains the visible content of a webpage?', '["<head>", "<html>", "<body>", "<title>"]', 2, 4);