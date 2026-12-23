CREATE TYPE public.app_role AS ENUM ('coach', 'client');
CREATE TYPE public.movement_pattern AS ENUM ('Squat', 'Hinge', 'Push', 'Pull', 'Carry', 'Core', 'Mobility');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url, updated_at) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE INDEX user_roles_user_id_idx ON public.user_roles (user_id);

CREATE TABLE public.client_coaches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (client_id)
);
GRANT SELECT ON public.client_coaches TO authenticated;
GRANT ALL ON public.client_coaches TO service_role;
ALTER TABLE public.client_coaches ENABLE ROW LEVEL SECURITY;
CREATE INDEX client_coaches_coach_client_idx ON public.client_coaches (coach_id, client_id);
CREATE INDEX client_coaches_client_idx ON public.client_coaches (client_id);

CREATE TABLE public.client_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  email text,
  token text NOT NULL DEFAULT encode(gen_random_bytes(18), 'hex') UNIQUE,
  status text NOT NULL DEFAULT 'pending',
  expires_at timestamptz NOT NULL DEFAULT now() + interval '14 days',
  accepted_by uuid,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT client_invites_status_check CHECK (status IN ('pending', 'accepted', 'revoked'))
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_invites TO authenticated;
GRANT ALL ON public.client_invites TO service_role;
ALTER TABLE public.client_invites ENABLE ROW LEVEL SECURITY;
CREATE INDEX client_invites_coach_created_idx ON public.client_invites (coach_id, created_at DESC);
CREATE INDEX client_invites_token_idx ON public.client_invites (token);

CREATE TABLE public.exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  movement_pattern public.movement_pattern NOT NULL,
  muscle_group text NOT NULL,
  default_sets integer NOT NULL DEFAULT 3,
  default_reps text NOT NULL DEFAULT '10 reps',
  rest_seconds integer NOT NULL DEFAULT 60,
  coaching_cue text NOT NULL DEFAULT '',
  youtube_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exercises_sets_check CHECK (default_sets BETWEEN 1 AND 12),
  CONSTRAINT exercises_rest_check CHECK (rest_seconds BETWEEN 0 AND 900)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exercises TO authenticated;
GRANT ALL ON public.exercises TO service_role;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
CREATE INDEX exercises_coach_created_idx ON public.exercises (coach_id, created_at DESC);

CREATE TABLE public.workouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  estimated_minutes integer NOT NULL DEFAULT 45,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT workouts_minutes_check CHECK (estimated_minutes BETWEEN 5 AND 240)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workouts TO authenticated;
GRANT ALL ON public.workouts TO service_role;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
CREATE INDEX workouts_coach_created_idx ON public.workouts (coach_id, created_at DESC);

CREATE TABLE public.workout_exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id uuid NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  exercise_id uuid NOT NULL REFERENCES public.exercises(id) ON DELETE RESTRICT,
  position integer NOT NULL,
  sets integer NOT NULL,
  reps text NOT NULL,
  rest_seconds integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT workout_exercises_sets_check CHECK (sets BETWEEN 1 AND 12),
  CONSTRAINT workout_exercises_rest_check CHECK (rest_seconds BETWEEN 0 AND 900),
  UNIQUE (workout_id, position)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workout_exercises TO authenticated;
GRANT ALL ON public.workout_exercises TO service_role;
ALTER TABLE public.workout_exercises ENABLE ROW LEVEL SECURITY;
CREATE INDEX workout_exercises_workout_position_idx ON public.workout_exercises (workout_id, position);
CREATE INDEX workout_exercises_exercise_idx ON public.workout_exercises (exercise_id);

CREATE TABLE public.workout_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id uuid NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_date date NOT NULL,
  status text NOT NULL DEFAULT 'scheduled',
  is_adapted_by_ai boolean NOT NULL DEFAULT false,
  adaptation_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT workout_assignments_status_check CHECK (status IN ('scheduled', 'completed')),
  UNIQUE (workout_id, client_id, assigned_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workout_assignments TO authenticated;
GRANT ALL ON public.workout_assignments TO service_role;
ALTER TABLE public.workout_assignments ENABLE ROW LEVEL SECURITY;
CREATE INDEX workout_assignments_client_date_idx ON public.workout_assignments (client_id, assigned_date DESC);
CREATE INDEX workout_assignments_coach_date_idx ON public.workout_assignments (coach_id, assigned_date DESC);
CREATE INDEX workout_assignments_workout_idx ON public.workout_assignments (workout_id);

CREATE TABLE public.set_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.workout_assignments(id) ON DELETE CASCADE,
  workout_exercise_id uuid NOT NULL REFERENCES public.workout_exercises(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  set_number integer NOT NULL,
  reps integer NOT NULL,
  weight numeric(8,2) NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT set_logs_set_check CHECK (set_number BETWEEN 1 AND 12),
  CONSTRAINT set_logs_reps_check CHECK (reps BETWEEN 0 AND 1000),
  CONSTRAINT set_logs_weight_check CHECK (weight >= 0),
  UNIQUE (assignment_id, workout_exercise_id, set_number)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.set_logs TO authenticated;
GRANT ALL ON public.set_logs TO service_role;
ALTER TABLE public.set_logs ENABLE ROW LEVEL SECURITY;
CREATE INDEX set_logs_client_completed_idx ON public.set_logs (client_id, completed_at DESC);
CREATE INDEX set_logs_coach_completed_idx ON public.set_logs (coach_id, completed_at DESC);
CREATE INDEX set_logs_assignment_idx ON public.set_logs (assignment_id);
CREATE INDEX set_logs_workout_exercise_idx ON public.set_logs (workout_exercise_id);

CREATE TABLE public.workout_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.workout_assignments(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  duration_seconds integer NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now(),
  is_adapted_by_ai boolean NOT NULL DEFAULT false,
  adaptation_notes text,
  CONSTRAINT workout_logs_duration_check CHECK (duration_seconds >= 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workout_logs TO authenticated;
GRANT ALL ON public.workout_logs TO service_role;
ALTER TABLE public.workout_logs ENABLE ROW LEVEL SECURITY;
CREATE INDEX workout_logs_client_completed_idx ON public.workout_logs (client_id, completed_at DESC);
CREATE INDEX workout_logs_coach_completed_idx ON public.workout_logs (coach_id, completed_at DESC);
CREATE INDEX workout_logs_assignment_idx ON public.workout_logs (assignment_id);

CREATE TABLE public.recovery_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_name text NOT NULL,
  duration_seconds integer NOT NULL DEFAULT 900,
  completed_at timestamptz NOT NULL DEFAULT now(),
  is_adapted_by_ai boolean NOT NULL DEFAULT false,
  adaptation_notes text,
  CONSTRAINT recovery_logs_duration_check CHECK (duration_seconds >= 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recovery_logs TO authenticated;
GRANT ALL ON public.recovery_logs TO service_role;
ALTER TABLE public.recovery_logs ENABLE ROW LEVEL SECURITY;
CREATE INDEX recovery_logs_client_completed_idx ON public.recovery_logs (client_id, completed_at DESC);
CREATE INDEX recovery_logs_coach_completed_idx ON public.recovery_logs (coach_id, completed_at DESC);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    new.id,
    COALESCE(NULLIF(new.raw_user_meta_data ->> 'full_name', ''), split_part(COALESCE(new.email, 'ONE PERCENT athlete'), '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.complete_account_setup(
  p_role public.app_role,
  p_full_name text,
  p_invite_code text DEFAULT NULL
)
RETURNS public.app_role
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_existing_role public.app_role;
  v_coach_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'You must be signed in.';
  END IF;

  UPDATE public.profiles
  SET full_name = NULLIF(trim(p_full_name), ''), updated_at = now()
  WHERE id = v_user_id AND NULLIF(trim(p_full_name), '') IS NOT NULL;

  SELECT role INTO v_existing_role FROM public.user_roles WHERE user_id = v_user_id;
  IF v_existing_role IS NOT NULL AND v_existing_role <> p_role THEN
    RAISE EXCEPTION 'This account role has already been set.';
  END IF;

  IF v_existing_role IS NULL THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (v_user_id, p_role);
  END IF;

  IF p_role = 'client' AND NULLIF(trim(COALESCE(p_invite_code, '')), '') IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.client_coaches WHERE client_id = v_user_id) THEN
    UPDATE public.client_invites
    SET status = 'accepted', accepted_by = v_user_id, accepted_at = now()
    WHERE token = trim(p_invite_code)
      AND status = 'pending'
      AND expires_at > now()
      AND (
        email IS NULL OR lower(email) = lower((SELECT email FROM auth.users WHERE id = v_user_id))
      )
    RETURNING coach_id INTO v_coach_id;

    IF v_coach_id IS NULL THEN
      RAISE EXCEPTION 'This invite is invalid, expired, or intended for another email.';
    END IF;

    INSERT INTO public.client_coaches (coach_id, client_id)
    VALUES (v_coach_id, v_user_id)
    ON CONFLICT (client_id) DO NOTHING;
  END IF;

  RETURN p_role;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.complete_account_setup(public.app_role, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_account_setup(public.app_role, text, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_workout_plan(
  p_name text,
  p_description text,
  p_estimated_minutes integer,
  p_client_id uuid,
  p_assigned_date date,
  p_items jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_workout_id uuid;
  v_item record;
BEGIN
  IF NOT public.has_role(auth.uid(), 'coach') THEN
    RAISE EXCEPTION 'Coach access required.';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.client_coaches
    WHERE coach_id = auth.uid() AND client_id = p_client_id
  ) THEN
    RAISE EXCEPTION 'This client is not linked to your workspace.';
  END IF;
  IF NULLIF(trim(p_name), '') IS NULL THEN
    RAISE EXCEPTION 'Workout name is required.';
  END IF;
  IF jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Add at least one exercise.';
  END IF;

  INSERT INTO public.workouts (coach_id, name, description, estimated_minutes)
  VALUES (auth.uid(), trim(p_name), COALESCE(p_description, ''), p_estimated_minutes)
  RETURNING id INTO v_workout_id;

  FOR v_item IN
    SELECT * FROM jsonb_to_recordset(p_items)
      AS item(exercise_id uuid, sets integer, reps text, rest_seconds integer, position integer)
  LOOP
    INSERT INTO public.workout_exercises (workout_id, exercise_id, position, sets, reps, rest_seconds)
    VALUES (v_workout_id, v_item.exercise_id, v_item.position, v_item.sets, v_item.reps, v_item.rest_seconds);
  END LOOP;

  INSERT INTO public.workout_assignments (workout_id, coach_id, client_id, assigned_date)
  VALUES (v_workout_id, auth.uid(), p_client_id, p_assigned_date);

  RETURN v_workout_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_workout_plan(text, text, integer, uuid, date, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_workout_plan(text, text, integer, uuid, date, jsonb) TO authenticated, service_role;

CREATE POLICY "Users read linked profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (select auth.uid())
    OR id IN (SELECT client_id FROM public.client_coaches WHERE coach_id = (select auth.uid()))
    OR id IN (SELECT coach_id FROM public.client_coaches WHERE client_id = (select auth.uid()))
  );
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE POLICY "Users read own role" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE POLICY "Linked users read coach relationship" ON public.client_coaches
  FOR SELECT TO authenticated
  USING (coach_id = (select auth.uid()) OR client_id = (select auth.uid()));

CREATE POLICY "Coaches read own invites" ON public.client_invites
  FOR SELECT TO authenticated
  USING (coach_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'coach')));
CREATE POLICY "Coaches create own invites" ON public.client_invites
  FOR INSERT TO authenticated
  WITH CHECK (coach_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'coach')));
CREATE POLICY "Coaches update own invites" ON public.client_invites
  FOR UPDATE TO authenticated
  USING (coach_id = (select auth.uid())) WITH CHECK (coach_id = (select auth.uid()));
CREATE POLICY "Coaches delete own invites" ON public.client_invites
  FOR DELETE TO authenticated USING (coach_id = (select auth.uid()));

CREATE POLICY "Users read available exercises" ON public.exercises
  FOR SELECT TO authenticated
  USING (
    coach_id IS NULL
    OR coach_id = (select auth.uid())
    OR coach_id IN (SELECT coach_id FROM public.client_coaches WHERE client_id = (select auth.uid()))
  );
CREATE POLICY "Coaches create exercises" ON public.exercises
  FOR INSERT TO authenticated
  WITH CHECK (coach_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'coach')));
CREATE POLICY "Coaches update own exercises" ON public.exercises
  FOR UPDATE TO authenticated
  USING (coach_id = (select auth.uid())) WITH CHECK (coach_id = (select auth.uid()));
CREATE POLICY "Coaches delete own exercises" ON public.exercises
  FOR DELETE TO authenticated USING (coach_id = (select auth.uid()));

CREATE POLICY "Users read assigned workouts" ON public.workouts
  FOR SELECT TO authenticated
  USING (
    (coach_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'coach')))
    OR id IN (SELECT workout_id FROM public.workout_assignments WHERE client_id = (select auth.uid()))
  );
CREATE POLICY "Coaches create workouts" ON public.workouts
  FOR INSERT TO authenticated
  WITH CHECK (coach_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'coach')));
CREATE POLICY "Coaches update own workouts" ON public.workouts
  FOR UPDATE TO authenticated
  USING (coach_id = (select auth.uid())) WITH CHECK (coach_id = (select auth.uid()));
CREATE POLICY "Coaches delete own workouts" ON public.workouts
  FOR DELETE TO authenticated USING (coach_id = (select auth.uid()));

CREATE POLICY "Users read workout exercises" ON public.workout_exercises
  FOR SELECT TO authenticated
  USING (workout_id IN (SELECT id FROM public.workouts));
CREATE POLICY "Coaches create workout exercises" ON public.workout_exercises
  FOR INSERT TO authenticated
  WITH CHECK (workout_id IN (SELECT id FROM public.workouts WHERE coach_id = (select auth.uid())));
CREATE POLICY "Coaches update workout exercises" ON public.workout_exercises
  FOR UPDATE TO authenticated
  USING (workout_id IN (SELECT id FROM public.workouts WHERE coach_id = (select auth.uid())))
  WITH CHECK (workout_id IN (SELECT id FROM public.workouts WHERE coach_id = (select auth.uid())));
CREATE POLICY "Coaches delete workout exercises" ON public.workout_exercises
  FOR DELETE TO authenticated
  USING (workout_id IN (SELECT id FROM public.workouts WHERE coach_id = (select auth.uid())));

CREATE POLICY "Users read own assignments" ON public.workout_assignments
  FOR SELECT TO authenticated
  USING (client_id = (select auth.uid()) OR coach_id = (select auth.uid()));
CREATE POLICY "Coaches assign linked clients" ON public.workout_assignments
  FOR INSERT TO authenticated
  WITH CHECK (
    coach_id = (select auth.uid())
    AND (select public.has_role((select auth.uid()), 'coach'))
    AND client_id IN (SELECT client_id FROM public.client_coaches WHERE coach_id = (select auth.uid()))
  );
CREATE POLICY "Coaches update own assignments" ON public.workout_assignments
  FOR UPDATE TO authenticated
  USING (coach_id = (select auth.uid())) WITH CHECK (coach_id = (select auth.uid()));
CREATE POLICY "Coaches delete own assignments" ON public.workout_assignments
  FOR DELETE TO authenticated USING (coach_id = (select auth.uid()));

CREATE POLICY "Users read own set logs" ON public.set_logs
  FOR SELECT TO authenticated
  USING (client_id = (select auth.uid()) OR coach_id = (select auth.uid()));
CREATE POLICY "Clients create own set logs" ON public.set_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    client_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.workout_assignments wa
      WHERE wa.id = assignment_id AND wa.client_id = (select auth.uid()) AND wa.coach_id = coach_id
    )
    AND EXISTS (
      SELECT 1 FROM public.workout_assignments wa
      JOIN public.workout_exercises we ON we.workout_id = wa.workout_id
      WHERE wa.id = assignment_id AND we.id = workout_exercise_id
    )
  );
CREATE POLICY "Clients update own set logs" ON public.set_logs
  FOR UPDATE TO authenticated
  USING (client_id = (select auth.uid())) WITH CHECK (client_id = (select auth.uid()));
CREATE POLICY "Clients delete own set logs" ON public.set_logs
  FOR DELETE TO authenticated USING (client_id = (select auth.uid()));

CREATE POLICY "Users read own workout logs" ON public.workout_logs
  FOR SELECT TO authenticated
  USING (client_id = (select auth.uid()) OR coach_id = (select auth.uid()));
CREATE POLICY "Clients create own workout logs" ON public.workout_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    client_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.workout_assignments wa
      WHERE wa.id = assignment_id AND wa.client_id = (select auth.uid()) AND wa.coach_id = coach_id
    )
  );
CREATE POLICY "Clients update own workout logs" ON public.workout_logs
  FOR UPDATE TO authenticated
  USING (client_id = (select auth.uid())) WITH CHECK (client_id = (select auth.uid()));
CREATE POLICY "Clients delete own workout logs" ON public.workout_logs
  FOR DELETE TO authenticated USING (client_id = (select auth.uid()));

CREATE POLICY "Users read own recovery logs" ON public.recovery_logs
  FOR SELECT TO authenticated
  USING (client_id = (select auth.uid()) OR coach_id = (select auth.uid()));
CREATE POLICY "Clients create own recovery logs" ON public.recovery_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    client_id = (select auth.uid())
    AND coach_id IN (SELECT coach_id FROM public.client_coaches WHERE client_id = (select auth.uid()))
  );
CREATE POLICY "Clients update own recovery logs" ON public.recovery_logs
  FOR UPDATE TO authenticated
  USING (client_id = (select auth.uid())) WITH CHECK (client_id = (select auth.uid()));
CREATE POLICY "Clients delete own recovery logs" ON public.recovery_logs
  FOR DELETE TO authenticated USING (client_id = (select auth.uid()));

INSERT INTO public.exercises (id, coach_id, name, movement_pattern, muscle_group, default_sets, default_reps, rest_seconds, coaching_cue, youtube_url)
VALUES
  ('10000000-0000-0000-0000-000000000001', NULL, 'Goblet Squat', 'Squat', 'Quads & glutes', 3, '10 reps', 60, 'Controlled tempo. Keep your chest tall and drive through the whole foot.', 'https://www.youtube.com/watch?v=MeIiIdhvXT4'),
  ('10000000-0000-0000-0000-000000000002', NULL, 'Tempo Push-Up', 'Push', 'Chest & triceps', 3, '8 reps', 45, 'Lower for three seconds and keep your ribs gently stacked.', 'https://www.youtube.com/watch?v=IODxDxX7oi4'),
  ('10000000-0000-0000-0000-000000000003', NULL, 'One-Arm Dumbbell Row', 'Pull', 'Back & biceps', 3, '10 / side', 60, 'Pause for one second at the top without rotating your torso.', 'https://www.youtube.com/watch?v=roCP6wCXPqo'),
  ('10000000-0000-0000-0000-000000000004', NULL, 'Romanian Deadlift', 'Hinge', 'Posterior chain', 3, '12 reps', 75, 'Keep your knees soft and push your hips back with a long spine.', 'https://www.youtube.com/watch?v=JCXUYuzwNrM');

CREATE VIEW public.coach_client_stats
WITH (security_invoker = true) AS
SELECT
  cc.coach_id,
  cc.client_id,
  COUNT(DISTINCT wa.id) FILTER (WHERE wa.assigned_date BETWEEN current_date - 6 AND current_date) AS weekly_assignments,
  COUNT(DISTINCT wl.id) FILTER (WHERE wl.completed_at >= date_trunc('day', now()) - interval '6 days') AS weekly_completions,
  COUNT(DISTINCT wa.id) FILTER (WHERE wa.is_adapted_by_ai) AS ai_adaptations
FROM public.client_coaches cc
LEFT JOIN public.workout_assignments wa ON wa.client_id = cc.client_id AND wa.coach_id = cc.coach_id
LEFT JOIN public.workout_logs wl ON wl.client_id = cc.client_id AND wl.coach_id = cc.coach_id
GROUP BY cc.coach_id, cc.client_id;
GRANT SELECT ON public.coach_client_stats TO authenticated;
GRANT ALL ON public.coach_client_stats TO service_role;

ALTER PUBLICATION supabase_realtime ADD TABLE public.workout_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.set_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.recovery_logs;