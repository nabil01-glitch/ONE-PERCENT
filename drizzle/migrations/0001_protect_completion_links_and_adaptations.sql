CREATE UNIQUE INDEX workout_logs_assignment_unique_idx ON public.workout_logs (assignment_id);

CREATE OR REPLACE FUNCTION public.validate_assignment_owner()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.workouts WHERE id = new.workout_id AND coach_id = new.coach_id) THEN
    RAISE EXCEPTION 'The workout must belong to the assigning coach.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.client_coaches WHERE client_id = new.client_id AND coach_id = new.coach_id) THEN
    RAISE EXCEPTION 'The client must be linked to this coach.';
  END IF;
  RETURN new;
END;
$$;
CREATE TRIGGER validate_workout_assignment BEFORE INSERT OR UPDATE ON public.workout_assignments FOR EACH ROW EXECUTE FUNCTION public.validate_assignment_owner();

CREATE OR REPLACE FUNCTION public.validate_training_log()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_assignment public.workout_assignments;
BEGIN
  SELECT * INTO v_assignment FROM public.workout_assignments WHERE id = new.assignment_id;
  IF v_assignment.id IS NULL OR v_assignment.client_id <> new.client_id OR v_assignment.coach_id <> new.coach_id THEN
    RAISE EXCEPTION 'The log must match its assignment and client.';
  END IF;
  IF TG_TABLE_NAME = 'set_logs' THEN
    IF NOT EXISTS (SELECT 1 FROM public.workout_exercises WHERE id = new.workout_exercise_id AND workout_id = v_assignment.workout_id AND sets >= new.set_number) THEN
      RAISE EXCEPTION 'The set must be part of the assigned workout.';
    END IF;
  END IF;
  RETURN new;
END;
$$;
CREATE TRIGGER validate_set_log BEFORE INSERT OR UPDATE ON public.set_logs FOR EACH ROW EXECUTE FUNCTION public.validate_training_log();
CREATE TRIGGER validate_workout_log BEFORE INSERT OR UPDATE ON public.workout_logs FOR EACH ROW EXECUTE FUNCTION public.validate_training_log();

CREATE OR REPLACE FUNCTION public.validate_recovery_log()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.client_coaches WHERE client_id = new.client_id AND coach_id = new.coach_id) THEN
    RAISE EXCEPTION 'The recovery log must match the client’s coach.';
  END IF;
  RETURN new;
END;
$$;
CREATE TRIGGER validate_recovery_log BEFORE INSERT OR UPDATE ON public.recovery_logs FOR EACH ROW EXECUTE FUNCTION public.validate_recovery_log();

CREATE OR REPLACE FUNCTION public.save_client_adaptation(p_assignment_id uuid, p_notes text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF auth.uid() IS NULL OR length(p_notes) > 1000 THEN RAISE EXCEPTION 'Invalid adaptation.'; END IF;
  UPDATE public.workout_assignments SET adaptation_notes = p_notes
  WHERE id = p_assignment_id AND client_id = auth.uid() RETURNING id INTO v_id;
  IF v_id IS NULL THEN RAISE EXCEPTION 'This assignment is not yours.'; END IF;
  RETURN v_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.save_client_adaptation(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.save_client_adaptation(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE VIEW public.coach_client_stats WITH (security_invoker = true) AS
SELECT cc.coach_id, cc.client_id,
 (SELECT count(*) FROM public.workout_assignments wa WHERE wa.client_id = cc.client_id AND wa.coach_id = cc.coach_id AND wa.assigned_date BETWEEN current_date - 6 AND current_date) AS weekly_assignments,
 (SELECT count(*) FROM public.workout_logs wl JOIN public.workout_assignments wa ON wa.id = wl.assignment_id WHERE wl.client_id = cc.client_id AND wl.coach_id = cc.coach_id AND wa.assigned_date BETWEEN current_date - 6 AND current_date) AS weekly_completions,
 (SELECT count(*) FROM public.workout_assignments wa WHERE wa.client_id = cc.client_id AND wa.coach_id = cc.coach_id AND wa.is_adapted_by_ai) AS ai_adaptations
FROM public.client_coaches cc;

CREATE VIEW public.client_activity_days WITH (security_invoker = true) AS
SELECT client_id, completed_at::date AS activity_date, sum(duration_seconds)::bigint AS duration_seconds, count(*)::bigint AS sessions
FROM (
 SELECT client_id, completed_at, duration_seconds FROM public.workout_logs
 UNION ALL SELECT client_id, completed_at, duration_seconds FROM public.recovery_logs
) activity GROUP BY client_id, completed_at::date;
GRANT SELECT ON public.client_activity_days TO authenticated;
GRANT ALL ON public.client_activity_days TO service_role;