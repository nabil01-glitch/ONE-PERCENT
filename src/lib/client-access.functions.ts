import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { addClientSchema, assertPortalRole, generatePersonalAccessCode } from "./client-access";

export const addClient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(addClientSchema)
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const role = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .single();
    assertPortalRole(role.data?.role, "coach");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const accessCode = generatePersonalAccessCode();
    const created = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: accessCode,
      email_confirm: true,
      user_metadata: { full_name: data.fullName },
    });
    if (created.error || !created.data.user)
      throw new Error(
        "Could not create this client. The email may already have an account; no existing account was changed.",
      );
    const linked = await supabaseAdmin.rpc("provision_coaching_client", {
      p_coach_id: context.userId,
      p_client_id: created.data.user.id,
      p_full_name: data.fullName,
      p_track: data.track,
    });
    if (linked.error) {
      const cleanup = await supabaseAdmin.auth.admin.deleteUser(created.data.user.id);
      if (cleanup.error)
        throw new Error(
          "Client setup did not finish. Do not retry with this email until the incomplete account is removed.",
        );
      throw new Error(
        "Client setup did not finish. No client account was retained; please try again.",
      );
    }
    return { email: data.email, fullName: data.fullName, accessCode };
  });

export const resetClientAccessCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ clientId: z.string().guid() }))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "no-store");
    const role = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .single();
    assertPortalRole(role.data?.role, "coach");
    const link = await context.supabase
      .from("client_coaches")
      .select("id")
      .eq("coach_id", context.userId)
      .eq("client_id", data.clientId)
      .single();
    if (link.error || !link.data) throw new Error("Unauthorized");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [client, profile, clientRole] = await Promise.all([
      supabaseAdmin.auth.admin.getUserById(data.clientId),
      context.supabase.from("profiles").select("full_name").eq("id", data.clientId).single(),
      supabaseAdmin.from("user_roles").select("role").eq("user_id", data.clientId).single(),
    ]);
    assertPortalRole(clientRole.data?.role, "client");
    if (client.error || !client.data.user.email || profile.error)
      throw new Error("This client account could not be found.");
    const accessCode = generatePersonalAccessCode();
    const updated = await supabaseAdmin.auth.admin.updateUserById(data.clientId, {
      password: accessCode,
    });
    if (updated.error) throw new Error("The access code could not be reset. Please try again.");
    return { email: client.data.user.email, fullName: profile.data.full_name, accessCode };
  });
