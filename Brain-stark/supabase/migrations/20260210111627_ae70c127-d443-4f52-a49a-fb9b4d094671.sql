-- Create a function to auto-update user level based on total_points
CREATE OR REPLACE FUNCTION public.update_user_level()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.total_points >= 5000 THEN
    NEW.level := 'expert';
  ELSIF NEW.total_points >= 2000 THEN
    NEW.level := 'advanced';
  ELSIF NEW.total_points >= 500 THEN
    NEW.level := 'intermediate';
  ELSE
    NEW.level := 'beginner';
  END IF;
  RETURN NEW;
END;
$function$;

-- Create trigger to auto-update level on profile changes
CREATE TRIGGER trigger_update_user_level
BEFORE UPDATE OF total_points ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_user_level();