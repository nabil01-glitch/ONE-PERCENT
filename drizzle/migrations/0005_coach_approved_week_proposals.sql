ALTER TABLE public.workouts ADD COLUMN cardio_minutes integer NOT NULL DEFAULT 0 CHECK (cardio_minutes BETWEEN 0 AND 120);
CREATE TABLE public.week_proposals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), client_id uuid NOT NULL REFERENCES public.profiles(id), coach_id uuid NOT NULL REFERENCES public.profiles(id), week_start date NOT NULL, request jsonb NOT NULL, original_snapshot jsonb NOT NULL, plan jsonb, status text NOT NULL DEFAULT 'generating' CHECK(status IN ('generating','pending','approved','rejected','failed')), review_note text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz);
CREATE INDEX week_proposals_client_idx ON public.week_proposals(client_id,created_at DESC);
CREATE INDEX week_proposals_coach_idx ON public.week_proposals(coach_id,created_at DESC);
CREATE UNIQUE INDEX week_proposals_active_idx ON public.week_proposals(client_id,week_start) WHERE status IN ('generating','pending');
GRANT SELECT ON public.week_proposals TO authenticated;
GRANT ALL ON public.week_proposals TO service_role;
ALTER TABLE public.week_proposals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Linked users read proposals" ON public.week_proposals FOR SELECT TO authenticated USING ((client_id=(select auth.uid()) OR coach_id=(select auth.uid())) AND EXISTS (SELECT 1 FROM public.client_coaches cc WHERE cc.client_id=week_proposals.client_id AND cc.coach_id=week_proposals.coach_id));
CREATE FUNCTION public.week_snapshot(p_client uuid,p_start date) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$ SELECT jsonb_build_object('assignments',coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.id) FROM public.workout_assignments a WHERE a.client_id=p_client AND a.assigned_date BETWEEN p_start AND p_start+6),'[]'::jsonb),'items',coalesce((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM public.workout_exercises i WHERE i.workout_id IN (SELECT a.workout_id FROM public.workout_assignments a WHERE a.client_id=p_client AND a.assigned_date BETWEEN p_start AND p_start+6)),'[]'::jsonb)); $$;
REVOKE ALL ON FUNCTION public.week_snapshot(uuid,date) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.week_snapshot(uuid,date) TO authenticated,service_role;
CREATE FUNCTION public.lock_logged_assignment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN PERFORM 1 FROM public.workout_assignments WHERE id=NEW.assignment_id FOR UPDATE; RETURN NEW; END; $$;
CREATE TRIGGER lock_set_assignment BEFORE INSERT OR UPDATE ON public.set_logs FOR EACH ROW EXECUTE FUNCTION public.lock_logged_assignment();
CREATE TRIGGER lock_completed_assignment BEFORE INSERT OR UPDATE ON public.workout_logs FOR EACH ROW EXECUTE FUNCTION public.lock_logged_assignment();
CREATE FUNCTION public.review_week_proposal(p_id uuid,p_coach uuid,p_approve boolean,p_note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.week_proposals; s jsonb; e jsonb; w uuid; ex uuid;
BEGIN
SELECT * INTO p FROM public.week_proposals WHERE id=p_id FOR UPDATE;
IF p.id IS NULL OR p.coach_id<>p_coach OR NOT public.has_role(p_coach,'coach') OR NOT EXISTS(SELECT 1 FROM public.client_coaches WHERE client_id=p.client_id AND coach_id=p_coach) THEN RAISE EXCEPTION 'Coach access required.'; END IF;
IF p.status<>'pending' THEN RAISE EXCEPTION 'This proposal is no longer pending.'; END IF;
IF NOT p_approve THEN UPDATE public.week_proposals SET status='rejected',review_note=left(p_note,600),reviewed_at=now() WHERE id=p_id; RETURN; END IF;
PERFORM 1 FROM public.workout_assignments WHERE client_id=p.client_id AND assigned_date BETWEEN p.week_start AND p.week_start+6 ORDER BY id FOR UPDATE;
PERFORM 1 FROM public.workout_exercises WHERE workout_id IN (SELECT workout_id FROM public.workout_assignments WHERE client_id=p.client_id AND assigned_date BETWEEN p.week_start AND p.week_start+6) ORDER BY id FOR UPDATE;
IF public.week_snapshot(p.client_id,p.week_start)<>p.original_snapshot THEN RAISE EXCEPTION 'The assigned week changed. Reject this proposal and request a new one.'; END IF;
IF EXISTS(SELECT 1 FROM public.set_logs WHERE assignment_id IN (SELECT id FROM public.workout_assignments WHERE client_id=p.client_id AND assigned_date BETWEEN p.week_start AND p.week_start+6)) OR EXISTS(SELECT 1 FROM public.workout_logs WHERE assignment_id IN (SELECT id FROM public.workout_assignments WHERE client_id=p.client_id AND assigned_date BETWEEN p.week_start AND p.week_start+6)) THEN RAISE EXCEPTION 'A workout has started. Logged training cannot be replaced.'; END IF;
IF EXISTS(SELECT 1 FROM jsonb_array_elements(p.plan->'sessions') s WHERE (s->>'date')::date<current_date) THEN RAISE EXCEPTION 'The proposed dates have passed. Request a new week.'; END IF;
DELETE FROM public.workout_assignments WHERE client_id=p.client_id AND assigned_date BETWEEN p.week_start AND p.week_start+6;
FOR s IN SELECT value FROM jsonb_array_elements(p.plan->'sessions') LOOP
INSERT INTO public.workouts(coach_id,name,description,estimated_minutes,cardio_minutes) VALUES(p_coach,s->>'name',concat(p.plan->>'coachNote',' | ',s->>'cardioCue'),ceil((s->>'estimatedSeconds')::numeric/60)::integer,(s->>'cardioMinutes')::integer) RETURNING id INTO w;
FOR e IN SELECT value FROM jsonb_array_elements(s->'exercises') LOOP
SELECT id INTO ex FROM public.exercises WHERE name=e->>'name' AND movement_pattern::text=e->>'pattern' AND (coach_id=p_coach OR coach_id IS NULL) ORDER BY id LIMIT 1;
IF ex IS NULL THEN INSERT INTO public.exercises(coach_id,name,movement_pattern,muscle_group,default_sets,default_reps,rest_seconds,coaching_cue,youtube_url) VALUES(p_coach,e->>'name',(e->>'pattern')::public.movement_pattern,e->>'pattern',3,e->>'reps',(e->>'rest_seconds')::integer,e->>'cue','') RETURNING id INTO ex; END IF;
INSERT INTO public.workout_exercises(workout_id,exercise_id,position,sets,reps,rest_seconds) VALUES(w,ex,(SELECT count(*) FROM public.workout_exercises WHERE workout_id=w),3,e->>'reps',(e->>'rest_seconds')::integer);
END LOOP;
INSERT INTO public.workout_assignments(workout_id,coach_id,client_id,assigned_date,is_adapted_by_ai,adaptation_notes,adaptation_count,adapted_at) VALUES(w,p_coach,p.client_id,(s->>'date')::date,true,p.plan->>'coachNote',1,now());
END LOOP;
UPDATE public.week_proposals SET status='approved',review_note=left(p_note,600),reviewed_at=now() WHERE id=p_id;
END; $$;
REVOKE ALL ON FUNCTION public.review_week_proposal(uuid,uuid,boolean,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.review_week_proposal(uuid,uuid,boolean,text) TO service_role;