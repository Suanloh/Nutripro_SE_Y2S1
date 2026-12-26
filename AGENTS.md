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

## Project rules

- Frontend-only prototype: all state lives in `src/lib/store.tsx` (React context saved to localStorage); no backend calls. Why: the brief asks for a non-backend prototype on mock data.
- Nutrition and budget maths stay pure in `src/lib/nutrition.ts`, tested in `src/test/nutrition.test.ts`. Why: targets, value ranking and feasibility are shared by several screens.
- Every screen renders inside the phone frame in `__root.tsx`; signed-in routes wrap their content in `AppShell`. Why: the app is designed for a 390x844 viewport.
- Flat colour-blocking only: tokens in `src/styles.css`, 2px ink borders, radius 0-4px, no gradients, blur or soft shadows. Why: the design system the user specified.
