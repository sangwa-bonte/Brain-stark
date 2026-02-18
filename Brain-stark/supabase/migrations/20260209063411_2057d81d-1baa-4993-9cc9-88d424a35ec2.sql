
-- Create function to update streak on lesson completion
CREATE OR REPLACE FUNCTION public.update_streak_on_completion()
RETURNS TRIGGER AS $$
DECLARE
    last_activity DATE;
    current_streak INTEGER;
BEGIN
    -- Only proceed if marking as completed
    IF NEW.completed = true AND (OLD.completed IS NULL OR OLD.completed = false) THEN
        -- Get user's last completed lesson date and current streak
        SELECT 
            DATE(MAX(up.completed_at)),
            COALESCE(p.streak, 0)
        INTO last_activity, current_streak
        FROM public.profiles p
        LEFT JOIN public.user_progress up ON up.user_id = p.user_id AND up.completed = true AND up.id != NEW.id
        WHERE p.user_id = NEW.user_id
        GROUP BY p.streak;

        -- Update the completed_at timestamp
        NEW.completed_at := now();

        -- Check if this is consecutive day activity
        IF last_activity IS NULL THEN
            -- First ever completion
            UPDATE public.profiles SET streak = 1, updated_at = now() WHERE user_id = NEW.user_id;
        ELSIF last_activity = CURRENT_DATE THEN
            -- Already completed something today, streak stays same
            NULL;
        ELSIF last_activity = CURRENT_DATE - INTERVAL '1 day' THEN
            -- Consecutive day, increment streak
            UPDATE public.profiles SET streak = streak + 1, updated_at = now() WHERE user_id = NEW.user_id;
        ELSE
            -- Streak broken, reset to 1
            UPDATE public.profiles SET streak = 1, updated_at = now() WHERE user_id = NEW.user_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for streak updates
DROP TRIGGER IF EXISTS trigger_update_streak ON public.user_progress;
CREATE TRIGGER trigger_update_streak
    BEFORE UPDATE ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.update_streak_on_completion();

-- Also trigger on insert for new completions
DROP TRIGGER IF EXISTS trigger_update_streak_insert ON public.user_progress;
CREATE TRIGGER trigger_update_streak_insert
    BEFORE INSERT ON public.user_progress
    FOR EACH ROW
    WHEN (NEW.completed = true)
    EXECUTE FUNCTION public.update_streak_on_completion();

-- Create function to award points on lesson/quiz completion
CREATE OR REPLACE FUNCTION public.award_points_on_completion()
RETURNS TRIGGER AS $$
DECLARE
    points_to_add INTEGER;
    lesson_duration INTEGER;
BEGIN
    -- Only award points if marking as completed
    IF NEW.completed = true AND (OLD IS NULL OR OLD.completed IS NULL OR OLD.completed = false) THEN
        -- Get lesson duration to calculate base points
        SELECT duration_minutes INTO lesson_duration
        FROM public.lessons
        WHERE id = NEW.lesson_id;

        -- Base points: 10 per lesson + 1 per minute of content
        points_to_add := 10 + COALESCE(lesson_duration, 0);

        -- Bonus points if quiz score is provided
        IF NEW.score IS NOT NULL THEN
            -- Add bonus points based on quiz score (max 50 bonus for 100%)
            points_to_add := points_to_add + (NEW.score / 2);
        END IF;

        -- Update user's total points
        UPDATE public.profiles 
        SET total_points = COALESCE(total_points, 0) + points_to_add,
            updated_at = now()
        WHERE user_id = NEW.user_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create triggers for points
DROP TRIGGER IF EXISTS trigger_award_points ON public.user_progress;
CREATE TRIGGER trigger_award_points
    AFTER INSERT OR UPDATE ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.award_points_on_completion();

-- Create function to check and award badges
CREATE OR REPLACE FUNCTION public.check_and_award_badges()
RETURNS TRIGGER AS $$
DECLARE
    user_total_points INTEGER;
    user_streak INTEGER;
    completed_lessons INTEGER;
    completed_courses INTEGER;
    perfect_quizzes INTEGER;
    badge_record RECORD;
BEGIN
    -- Get user stats
    SELECT 
        COALESCE(p.total_points, 0),
        COALESCE(p.streak, 0)
    INTO user_total_points, user_streak
    FROM public.profiles p
    WHERE p.user_id = NEW.user_id;

    -- Count completed lessons
    SELECT COUNT(*) INTO completed_lessons
    FROM public.user_progress
    WHERE user_id = NEW.user_id AND completed = true;

    -- Count perfect quiz scores
    SELECT COUNT(*) INTO perfect_quizzes
    FROM public.user_progress
    WHERE user_id = NEW.user_id AND completed = true AND score = 100;

    -- Check each badge
    FOR badge_record IN 
        SELECT b.id, b.name, b.points_required
        FROM public.badges b
        WHERE NOT EXISTS (
            SELECT 1 FROM public.user_badges ub 
            WHERE ub.badge_id = b.id AND ub.user_id = NEW.user_id
        )
    LOOP
        -- First Steps badge
        IF badge_record.name = 'First Steps' AND completed_lessons >= 1 THEN
            INSERT INTO public.user_badges (user_id, badge_id) VALUES (NEW.user_id, badge_record.id);
        END IF;

        -- Quiz Master badge (5 perfect scores)
        IF badge_record.name = 'Quiz Master' AND perfect_quizzes >= 5 THEN
            INSERT INTO public.user_badges (user_id, badge_id) VALUES (NEW.user_id, badge_record.id);
        END IF;

        -- 7-Day Streak badge
        IF badge_record.name = '7-Day Streak' AND user_streak >= 7 THEN
            INSERT INTO public.user_badges (user_id, badge_id) VALUES (NEW.user_id, badge_record.id);
        END IF;

        -- 30-Day Streak badge
        IF badge_record.name = '30-Day Streak' AND user_streak >= 30 THEN
            INSERT INTO public.user_badges (user_id, badge_id) VALUES (NEW.user_id, badge_record.id);
        END IF;

        -- Rising Star badge (1000 points)
        IF badge_record.name = 'Rising Star' AND user_total_points >= 1000 THEN
            INSERT INTO public.user_badges (user_id, badge_id) VALUES (NEW.user_id, badge_record.id);
        END IF;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for badge checking
DROP TRIGGER IF EXISTS trigger_check_badges ON public.user_progress;
CREATE TRIGGER trigger_check_badges
    AFTER INSERT OR UPDATE ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.check_and_award_badges();
