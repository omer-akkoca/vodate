# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Votade bir admin panel olarak kullanılacaktır. Buradan uygulama için içerik girişi ve app takibi yapılacaktır.

## Tech stack

- **React 19 + TypeScript**, built with **Vite**
- **Tailwind CSS** for all styling. Write styles as Tailwind utility classes and don't add new plain-CSS classes. (The current `src/index.css` still uses hand-written classes like `card`, `btn` and `muted`. Move them to Tailwind when you touch those screens.)
- **Supabase** (`@supabase/supabase-js`) for auth and data
- **Redux Toolkit** (`@reduxjs/toolkit` + `react-redux`) for global state. Create state with `createSlice`, and use the typed `useAppDispatch` / `useAppSelector` hooks (defined in `src/hooks/`) instead of the plain `useDispatch` / `useSelector`. Keep state that only one component needs in local `useState`.
- **React Router** (`react-router`, v8) for routing. Define routes with `createBrowserRouter` in `src/navigation/index.ts` and render them with `<RouterProvider>`. Navigate with `<Link>` / `useNavigate` instead of changing `window.location`.
- **TanStack Query** (`@tanstack/react-query`) for server state (all Supabase data). Wrap the app in `<QueryClientProvider>` from a provider in `src/providers/`. Use `useQuery` for reads and `useMutation` for writes, and keep server data out of Redux. See "Data fetching" below for where the code goes. (Not installed yet: `npm install @tanstack/react-query`.)
- **react-icons** for icons. Import each icon from its icon-set path (for example `import { FiUser } from 'react-icons/fi'`) and style it with Tailwind classes through `className` (`className="size-5 text-gray-500"`). Icons use `currentColor` and a `1em` default size, so color comes from `text-*` and size from `size-*` or the font size. Don't use the `size`/`color` props or `IconContext` for styling.
- **shadcn/ui** for UI components (Radix, `radix-nova` style, config in `components.json`). Add components with `npx shadcn@latest add <name>`. They land in `src/components/ui/` and become our own code, so edit them there. Import with the `@/` alias (`@/components/ui/button`). Merge classes with `cn` (from the `cn` package, re-exported in `src/lib/utils.ts`). Theme colors are CSS variables in `src/index.css` (`bg-primary`, `text-muted-foreground` and so on). The CLI writes `lucide-react` icons: after each `add`, replace them with react-icons equivalents (for example `import { FiX as XIcon } from 'react-icons/fi'`) and run `npm uninstall lucide-react`.

## Commands

```bash
npm install
npm run dev      # Vite dev server on http://localhost:5173
npm run build    # tsc -b (type check) then vite build
npm run lint     # oxlint (config: .oxlintrc.json)
npm run preview
```

## Folder structure

New code goes in these folders:

| Folder                    | What goes there                                                                                |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/lib/`                | Library setup and config (for example `supabase.ts`, the single shared Supabase client)        |
| `src/components/`         | Reusable UI pieces used in more than one place                                                 |
| `src/screens/`            | Pages, one per route                                                                           |
| `src/hooks/`              | All custom hooks except TanStack Query hooks. Don't define hooks inside components or screens. |
| `src/services/`           | Supabase request functions, one file per feature (for example `profiles.ts`)                   |
| `src/actions/`            | TanStack Query hooks, one file per feature, same file name as its service                      |
| `src/providers/`          | React context providers (auth/session and so on)                                               |
| `src/navigation/index.ts` | The React Router setup (`createBrowserRouter`). All route definitions live here.               |
| `src/store/index.ts`      | The Redux store (`configureStore`) and its `RootState` / `AppDispatch` types                   |
| `src/store/slices/`       | Redux slices, one file per feature (for example `authSlice.ts`)                                |

The existing code doesn't follow this layout yet. `LoginScreen` and `AccountScreen` are in `src/components/`, and `App.tsx` handles the session and picks a screen without a router. When you work on these, move the screens to `src/screens/`, the session logic to a provider and hook, and the routing to React Router in `src/navigation/index.ts`.

## Configuration

`src/lib/supabase.ts` reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local` (template in `.env.example`) and throws at import time if either is missing. The publishable key is meant for the browser and is not a secret. Secret keys (the Supabase service role key, X API keys) must never be added to this project, because everything in it runs client-side.

The Supabase project needs:

- Authentication → URL Configuration: `http://localhost:5173` as the Site URL and in Redirect URLs
- Authentication → Providers: Google and Email enabled

## Data fetching

Every Supabase request follows the same path: `src/services/<feature>.ts` → `src/actions/<feature>.ts` → the screen.

1. **Service** (`src/services/<feature>.ts`): plain async functions that call Supabase through the shared client in `src/lib/supabase.ts`. Throw when Supabase returns an `error`, otherwise return `data`. No React code here.
2. **Action** (`src/actions/<feature>.ts`): TanStack Query hooks (`useQuery` / `useMutation`) that call the service functions. Define the feature's query keys here (for example `profileKeys`), and have mutations invalidate the keys they affect.
3. **Screen**: calls only the action hooks. Screens and components never import `supabase` or a service function directly.

```ts
// src/services/profiles.ts
import { supabase } from "../lib/supabase";

export async function getProfile(id: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("username, avatar_url")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

// src/actions/profiles.ts
import { useQuery } from "@tanstack/react-query";
import { getProfile } from "../services/profiles";

export const profileKeys = {
  detail: (id: string) => ["profiles", id] as const,
};

export function useProfile(id: string) {
  return useQuery({
    queryKey: profileKeys.detail(id),
    queryFn: () => getProfile(id),
  });
}

// src/screens/AccountScreen.tsx
const { data: profile, isPending, error } = useProfile(user.id);
```

Auth calls (`supabase.auth.*`) also belong in a service file (for example `src/services/auth.ts`).

## Auth and data

- Sign-in uses Google OAuth or email/password. Both send the user back to `window.location.origin`. `LoginScreen` maps Supabase's English error messages to Turkish in `translateError`.
- **Admin authorization** comes from `user.app_metadata.role === 'admin'`. This value is carried in the JWT, so after the role is granted the user has to sign out and back in before it takes effect. Enforce admin-only data access in Supabase (RLS), not only in the UI.
- Profile data is read from the `profiles` table (`id` = auth user id; columns `username` and `avatar_url`).
