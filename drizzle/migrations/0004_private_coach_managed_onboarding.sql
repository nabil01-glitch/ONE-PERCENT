ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS coaching_track text NOT NULL DEFAULT 'General Fitness';
CREATE OR REPLACE FUNCTION public.complete_account_setup(p_role public.app_role, p_full_name text, p_invite_code text DEFAULT NULL) RETURNS public.app_role LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN RAISE EXCEPTION 'Unauthorized: accounts are managed by your coach.'; END; $$;
REVOKE EXECUTE ON FUNCTION public.complete_account_setup(public.app_role,text,text) FROM PUBLIC, anon, authenticated;
REVOKE INSERT,UPDATE,DELETE ON public.user_roles,public.client_coaches FROM anon,authenticated;
GRANT ALL ON public.profiles,public.user_roles,public.client_coaches TO service_role;
CREATE OR REPLACE FUNCTION public.provision_coaching_client(p_coach_id uuid,p_client_id uuid,p_full_name text,p_track text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.has_role(p_coach_id,'coach') THEN RAISE EXCEPTION 'Unauthorized'; END IF;
 IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=p_client_id) OR EXISTS (SELECT 1 FROM public.client_coaches WHERE client_id=p_client_id) THEN RAISE EXCEPTION 'Account already assigned'; END IF;
 IF NULLIF(trim(p_full_name),'') IS NULL OR p_track NOT IN ('Corporate Traveler','1-on-1 Hybrid','General Fitness') THEN RAISE EXCEPTION 'Invalid client details'; END IF;
 INSERT INTO public.profiles(id,full_name,coaching_track) VALUES(p_client_id,trim(p_full_name),p_track) ON CONFLICT(id) DO UPDATE SET full_name=excluded.full_name,coaching_track=excluded.coaching_track,updated_at=now();
 INSERT INTO public.user_roles(user_id,role) VALUES(p_client_id,'client');
 INSERT INTO public.client_coaches(coach_id,client_id) VALUES(p_coach_id,p_client_id);
END; $$;
REVOKE EXECUTE ON FUNCTION public.provision_coaching_client(uuid,uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.provision_coaching_client(uuid,uuid,text,text) TO service_role;
DO $$ DECLARE t text; r text; BEGIN
 FOREACH t IN ARRAY ARRAY['exercises','workouts','workout_exercises','workout_assignments','client_invites','set_logs','workout_logs','recovery_logs'] LOOP
 r := CASE WHEN t IN ('set_logs','workout_logs','recovery_logs') THEN 'client' ELSE 'coach' END;
 EXECUTE format('CREATE POLICY role_guard_insert ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), %L)))',t,r);
 EXECUTE format('CREATE POLICY role_guard_update ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), %L))) WITH CHECK ((select public.has_role((select auth.uid()), %L)))',t,r,r);
 EXECUTE format('CREATE POLICY role_guard_delete ON public.%I AS RESTRICTIVE FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), %L)))',t,r);
 END LOOP;
END; $$;