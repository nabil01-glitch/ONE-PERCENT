ALTER POLICY "Clients create own set logs" ON public.set_logs WITH CHECK (
 client_id = (select auth.uid())
 AND EXISTS (SELECT 1 FROM public.workout_assignments wa WHERE wa.id = set_logs.assignment_id AND wa.client_id = (select auth.uid()) AND wa.coach_id = set_logs.coach_id)
 AND EXISTS (SELECT 1 FROM public.workout_assignments wa JOIN public.workout_exercises we ON we.workout_id = wa.workout_id WHERE wa.id = set_logs.assignment_id AND we.id = set_logs.workout_exercise_id)
);
ALTER POLICY "Clients create own workout logs" ON public.workout_logs WITH CHECK (
 client_id = (select auth.uid())
 AND EXISTS (SELECT 1 FROM public.workout_assignments wa WHERE wa.id = workout_logs.assignment_id AND wa.client_id = (select auth.uid()) AND wa.coach_id = workout_logs.coach_id AND wa.is_adapted_by_ai = workout_logs.is_adapted_by_ai)
);
CREATE OR REPLACE FUNCTION public.validate_workout_log_ai_flag()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.workout_assignments WHERE id = new.assignment_id AND is_adapted_by_ai = new.is_adapted_by_ai) THEN
   RAISE EXCEPTION 'AI adaptation status must match the assigned workout.';
 END IF;
 RETURN new;
END;
$$;
CREATE TRIGGER validate_workout_ai_flag BEFORE INSERT OR UPDATE ON public.workout_logs FOR EACH ROW EXECUTE FUNCTION public.validate_workout_log_ai_flag();
CREATE OR REPLACE FUNCTION public.validate_workout_exercise_library()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.workouts w JOIN public.exercises e ON e.id = new.exercise_id WHERE w.id = new.workout_id AND (e.coach_id IS NULL OR e.coach_id = w.coach_id)) THEN
   RAISE EXCEPTION 'Choose an exercise from your own or the shared library.';
 END IF;
 RETURN new;
END;
$$;
CREATE TRIGGER validate_exercise_library BEFORE INSERT OR UPDATE ON public.workout_exercises FOR EACH ROW EXECUTE FUNCTION public.validate_workout_exercise_library();
ALTER POLICY "Clients create own recovery logs" ON public.recovery_logs WITH CHECK (
 client_id = (select auth.uid()) AND NOT is_adapted_by_ai
 AND coach_id IN (SELECT coach_id FROM public.client_coaches WHERE client_id = (select auth.uid()))
);
ALTER POLICY "Clients update own recovery logs" ON public.recovery_logs WITH CHECK (
 client_id = (select auth.uid()) AND NOT is_adapted_by_ai
 AND coach_id IN (SELECT coach_id FROM public.client_coaches WHERE client_id = (select auth.uid()))
);