<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Coaching workspace

- Use Lovable Cloud Auth for accounts and protected `user_roles` for one-time Coach/Client roles; editable profiles never grant access.
- Keep signed-in screens under `_authenticated/dashboard` and validate every private server function with `requireSupabaseAuth`; client preview never writes client logs.
- Keep coaching data in Cloud tables with ownership and client-link RLS; only Coach-verified server functions may provision Client accounts, roles and links through the service-only provisioning RPC. Public signup and self-service role assignment stay disabled.
- Exclude platform-generated integration and migration files from lint because the platform owns their formatting.

- Client access codes use Cloud Auth passwords, never a separate credential store; provisioning/reset server functions verify the caller’s Coach role and linked-client ownership before dynamically importing the admin client.
