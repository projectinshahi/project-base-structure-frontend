# Design system

The interface is calm and precise: it is built for people who spend their working day in it. A
quiet neutral canvas carries one confident brand color, and a single warm accent is used sparingly.
Hierarchy comes from typography and spacing rather than decoration. The one signature element is
the **blueprint dot grid** (`bg-blueprint`), tinted with the brand color. It appears only on the
public hero, the auth brand panel and the error pages. The admin workspace stays plain.

Run `npm run dev` and open **/showcase** to see every token and component in both themes.

## Where things live

| Layer            | File                                                | Contains                                                                                                                                                                |
| ---------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens           | [src/styles/theme.css](../src/styles/theme.css)     | Every color (light and `.dark`), radius, shadows, layout sizes. **The only place colors are defined.**                                                                  |
| Tailwind mapping | [src/styles/globals.css](../src/styles/globals.css) | `@theme inline` maps tokens to utilities (`bg-primary`, `text-muted-foreground`, `shadow-sm`, `font-display`…), base styles, `bg-blueprint`, `tabular`, reduced motion. |
| Fonts            | [src/config/fonts.ts](../src/config/fonts.ts)       | Three families via `next/font`, exposed as `--font-heading`, `--font-body`, `--font-code`.                                                                              |
| Brand and SEO    | [src/config/site.ts](../src/config/site.ts)         | Name, company, description, logo paths, support email, SEO settings.                                                                                                    |
| Theme behavior   | [src/config/theme.ts](../src/config/theme.ts)       | Default theme (system), storage key.                                                                                                                                    |
| Formats          | [src/config/formats.ts](../src/config/formats.ts)   | Locale, time zone, date/time formats, currency, page sizes.                                                                                                             |

Components use semantic utilities only (`bg-card`, `text-destructive`, `border-input`), never
hex values or Tailwind palette colors (`bg-teal-600`), so they follow any rebrand and both themes.

## Tokens

**Brand**

- `primary`: actions, links, focus rings, active navigation.
- `primary-soft`: selected or active backgrounds.
- `signal`: a warm accent for counters, unread dots and highlights. Use it rarely.

**Neutrals**

- `background`: the app canvas.
- `card` and `popover`: raised surfaces.
- `secondary`, `muted` and `accent`: quiet fills and hover states.
- `foreground` and `muted-foreground`: text.
- `border`, `input` and `ring`: lines and focus.
- `overlay`: the scrim behind dialogs.

**Semantic**

- `success`, `warning`, `info` and `destructive`.
- Each has a `-foreground` for text on the solid color, and a `-soft` tint for alerts and badges.

**Sidebar**

- `sidebar`, `sidebar-foreground`, `sidebar-accent` and `sidebar-border`.

**Shape and depth**

- `--radius` (0.625rem) is the base; `rounded-sm` to `rounded-2xl` derive from it.
- Shadows are `shadow-xs` to `shadow-lg`, tinted by `--shadow-color`. Most surfaces use a border plus `shadow-xs`.

**Layout**

- `--header-height`, `--sidebar-width`, `--sidebar-width-collapsed` and `--content-max-width`.

**Breakpoints**

- Tailwind defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536).
- Mobile first: the admin sidebar becomes a drawer below `lg`.

**Contrast is tested.** [src/styles/theme.test.ts](../src/styles/theme.test.ts) checks every
text/background pair in both themes for WCAG AA (4.5:1). A rebrand that breaks contrast fails `npm test`.

## Typography

| Role                     | Family              | Use                                                                                                            |
| ------------------------ | ------------------- | -------------------------------------------------------------------------------------------------------------- |
| Display (`font-display`) | Bricolage Grotesque | Page titles, hero, error codes, key figures. Use with restraint.                                               |
| Body (`font-sans`)       | Instrument Sans     | Everything else: 16px base, 15px for page descriptions, 14px (`text-sm`) in dense UI such as tables and menus. |
| Code (`font-mono`)       | Geist Mono          | IDs, references, request IDs.                                                                                  |

Use `tabular` (tabular figures) for numbers in tables and stats. Headings use sentence case.

## Components

| Group                        | Components                                                                                                                                                                                                                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primitives (`components/ui`) | Button (variants, sizes, `loading`), Input, Textarea, Select, Checkbox, RadioGroup, Switch, Label, Calendar, Card, Badge, Avatar, Tooltip, Separator, Accordion, Tabs, Breadcrumb, Progress, Alert, Dialog, AlertDialog, Sheet (drawer), Popover, DropdownMenu, Command, ScrollArea, Skeleton, Spinner, Toaster |
| Forms (`components/shared`)  | `Field` / `FormField` (label, hint, error, ARIA wiring, RHF), PasswordInput, SearchInput, MultiSelect, DatePicker, DateRangePicker (with presets), FileUpload (drag and drop, type/size/count checks, progress)                                                                                                 |
| Specialised inputs           | PhoneInput (country picker, emits E.164, country names from `Intl`), OtpInput (one input drawn as boxes: paste and SMS autofill work), ImageUpload (preview, replace, remove; circle or square)                                                                                                                 |
| Display extras               | StatCard (number, icon, change badge, loading, link), UserAvatar (photo or initials), CopyButton                                                                                                                                                                                                                |
| Utilities                    | `exportCsv` / `toCsv` (Excel-friendly, formula-injection guard), `useUnsavedChanges` (warns on tab close and in-app links), `handleFormError` (API field errors onto form fields)                                                                                                                               |
| Access                       | `Can`, `RequirePermission`, `AuthGuard`, `GuestGuard`, `AccessDenied`, `usePermissions`                                                                                                                                                                                                                         |
| States                       | LoadingState, EmptyState, ErrorState (async retry, request ID), DataState (loading → error → empty → content), ConfirmDialog (async, stays open on failure)                                                                                                                                                     |
| Data                         | DataTable + `useDataTableState` (server-side pagination, sorting, search, filters, date range, column visibility, row selection, bulk actions, row actions, skeleton/error/empty states), Pagination                                                                                                            |
| Page                         | PageHeader, Logo, ThemeToggle                                                                                                                                                                                                                                                                                   |
| Layouts                      | PublicLayout, AuthLayout, AdminShell (collapsible sidebar with Ctrl/⌘+B, mobile drawer, breadcrumbs, notifications, theme switcher, user menu, permission-aware navigation), ErrorPage                                                                                                                          |

The development-only showcase (`/showcase`) shows every component in its states. Its reference
lets you search by name, prop or task and shows the import path, variants, props and a usage
example with a copy button. The entries live in
[src/features/showcase/component-docs.ts](../src/features/showcase/component-docs.ts); add one when
you add a reusable component.

Interaction rules every component follows:

- Visible focus rings (`ring` color, 2px, offset).
- Hover and active feedback.
- Disabled at 50% opacity.
- Motion of 150–200ms, ease-out.
- All motion turned off under `prefers-reduced-motion`.

## Branding guide (new project)

1. **Name and copy:** edit [src/config/site.ts](../src/config/site.ts): `name`,
   `companyName`, `description`, `supportEmail`, `seo`. Per deployment, `NEXT_PUBLIC_APP_NAME`
   overrides the name.
2. **Colors:** edit the _Brand_ block in [src/styles/theme.css](../src/styles/theme.css), in both
   `:root` and `.dark`:
   - set `--primary` to your main brand color and `--primary-foreground` to readable text on it;
   - set `--primary-soft` to a very light tint (or a very dark one, for dark mode);
   - set `--ring` to match `--primary` (it is in the _Neutrals_ block);
   - optionally set `--signal`, and `--signal-foreground` to readable text on it.

   Adjust neutrals only if the brand needs a warmer or cooler gray. Run `npm test` to check contrast.

3. **Logo and icon:**
   - Replace `public/brand/mark.svg` (the square mark).
   - For a full logo image, set `site.logo.full` to `{ light, dark, width, height }`.
   - Replace `src/app/icon.svg`, the favicon / app icon used through the Next.js file convention.
4. **Fonts:** swap the families in [src/config/fonts.ts](../src/config/fonts.ts). The CSS variable
   names stay the same, so nothing else changes.
5. **Shape:** change `--radius` for sharper or softer corners everywhere.
6. **Navigation and features:**
   - [src/config/navigation.ts](../src/config/navigation.ts) holds the public and admin menus, with optional `permission`.
   - [src/config/features.ts](../src/config/features.ts) turns the public site, notifications and the theme switcher on or off.
7. **Formats:** set the locale, time zone, currency and page sizes in [src/config/formats.ts](../src/config/formats.ts).
8. Check `/showcase` in light and dark, then run `npm run verify`.

## Writing for the interface

- Name actions by what they do ("Send invitation", not "Submit"). Keep the same word in the
  resulting toast ("Invitation sent").
- Errors say what happened and how to fix it, without apologizing.
- Empty states invite the next action.
- Use sentence case everywhere.
