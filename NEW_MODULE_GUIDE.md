# New module guide

How to add a feature with its own pages, using the Category sample as the template. The example builds `brands`. The backend endpoints come first; see the backend's guide of the same name.

## Fast path: copy Category

```bash
cp -R src/features/categories src/features/brands
cp -R "src/app/(admin)/categories" "src/app/(admin)/brands"
mv src/features/brands/categories.api.ts src/features/brands/brands.api.ts
mv src/features/brands/categories.test.tsx src/features/brands/brands.test.tsx
mv src/features/brands/components/categories-page.tsx src/features/brands/components/brands-page.tsx
mv src/features/brands/components/category-dialog.tsx src/features/brands/components/brand-dialog.tsx
perl -pi -e 's/categories/brands/g; s/Categories/Brands/g; s/category/brand/g; s/Category/Brand/g' \
  src/features/brands/*.* src/features/brands/components/*.* "src/app/(admin)/brands/page.tsx"
```

(On Windows use Git Bash.) Run `npm run format` afterwards, because the new names change the line lengths. Then do the steps below. Delete the "SAMPLE MODULE" comments.

## 1. Types from the API

```bash
npm run openapi:sync -- ../acme-api/openapi/openapi.json
# or from a running backend:
npm run openapi:sync -- http://localhost:4000/api/docs/openapi.json
```

This updates `openapi/openapi.json` and `src/lib/api/schema.d.ts`. Commit both. `Schema<'Brand'>` is now a type; never write response types by hand.

## 2. API calls: `brands.api.ts`

Add `'Brand'` to `tagTypes` in `src/store/api.ts`. Then one entry per endpoint:

```ts
listBrands: build.query<ApiPaginated<Brand>, ListQuery>({
  query: (params) => ({ url: '/brands', params }),
  providesTags: (result) => [LIST, ...(result?.data.map((b) => ({ type: 'Brand' as const, id: b.id })) ?? [])],
}),
createBrand: build.mutation<Brand, BrandInput>({
  query: (data) => ({ url: '/brands', method: 'POST', data }),
  transformResponse: unwrapData<Brand>,
  invalidatesTags: [LIST],
}),
```

`invalidatesTags` makes every list on screen reload after a change. You get `useListBrandsQuery` and `useCreateBrandMutation` from it. Tokens, refresh and errors are handled for you.

## 3. The page

`brands-page.tsx` puts together ready-made parts:

| Part                              | From                                    | Gives you                                                          |
| --------------------------------- | --------------------------------------- | ------------------------------------------------------------------ |
| `PageHeader`                      | `components/shared/page-header`         | Title, description, buttons                                        |
| `useDataTableState` + `DataTable` | `components/shared/data-table`          | Search, filters, date range, sorting, pages, loading, empty, error |
| `Can`, `usePermissions`           | `components/auth/can`, `hooks/use-auth` | Show actions only to those who may use them                        |
| `ConfirmDialog`                   | `components/shared/confirm-dialog`      | Ask before deleting                                                |

The `id` of a sortable column must be a sort field of the backend. Search `/showcase` for more components before you build one.

## 4. The form

`brand-dialog.tsx`: a Zod schema that mirrors the backend's rules, `useForm` with `zodResolver`, and one `FormField` per input. `FormField` connects label, hint, error and screen-reader attributes. In the `catch` block call `handleFormError(form, error, 'Couldn’t save the brand')`: it places the backend's messages at their fields and shows the rest as a toast.

Reusable rules (name, email, password, phone) are in `src/validation/common.ts`.

## 5. Address, menu, permission

```ts
// src/constants/routes.ts
brands: '/brands',

// src/config/navigation.ts
{ title: 'Brands', href: routes.brands, icon: Award, permission: 'brands:read' },
```

Put the menu entry into a group of `adminNavigation` and import its icon from `lucide-react` at the top of the file. Add `'brand.created'` and the module's other audit actions to `src/features/audit-logs/audit-actions.ts`, so that the audit log's filter offers them.

`src/app/(admin)/brands/page.tsx` stays tiny: page title, `RequirePermission`, your component. Pages under `(admin)` require sign-in; pages under `(public)` don't.

## 6. Tests

- `brands.test.tsx`: the list loads, the form sends the right data, the backend's error appears at the field, buttons are hidden without permission.
- Browser test: add your endpoints to `e2e/support/mock-api.ts` (copy the `categories:` permission line and both blocks marked `Sample module`; without the permission the mock answers 403), add the page to `PAGES` in `e2e/visual.spec.ts`, and copy `e2e/categories.spec.ts`.

```bash
npx vitest run src/features/brands
npm run verify
npm run test:e2e -- brands visual
```

Then try it with the real backend.

## A page without an API

Create `src/app/(admin)/reports/page.tsx` that renders a component from `src/features/reports/`, then do step 5.

## Definition of done

- [ ] Loading, empty and error states look right
- [ ] Works at phone width, in dark mode and with the keyboard
- [ ] Actions are hidden without the permission, **and** the backend refuses them
- [ ] Only semantic colors (`bg-card`, `text-muted-foreground`), no hex values
- [ ] Tests for the form and the permission; `npm run verify` passes
