/**
 * Reference entries for the showcase: where each building block lives, what it takes and how to
 * use it. Development only. Add an entry when you add a reusable component.
 */
export interface ComponentDoc {
  name: string;
  /** Showcase section the entry is listed under. */
  section: string;
  /** Module to import from. */
  from: string;
  /** Exported names, if more than `name`. */
  exports?: string[];
  summary: string;
  /** Extra search terms. */
  keywords?: string;
  variants?: { prop: string; values: string[] }[];
  /** [prop, type, description] */
  props?: [string, string, string][];
  usage: string;
}

export const importLine = (doc: ComponentDoc) =>
  `import { ${(doc.exports ?? [doc.name]).join(', ')} } from '${doc.from}';`;

export const COMPONENT_DOCS: ComponentDoc[] = [
  // Buttons
  {
    name: 'Button',
    section: 'buttons',
    from: '@/components/ui/button',
    summary: 'Every clickable action. Use `asChild` to style a Link as a button.',
    keywords: 'action submit link cta',
    variants: [
      {
        prop: 'variant',
        values: ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'],
      },
      { prop: 'size', values: ['xs', 'sm', 'default', 'lg', 'icon', 'icon-sm'] },
    ],
    props: [
      ['loading', 'boolean', 'Shows a spinner, keeps the width and blocks clicks.'],
      ['asChild', 'boolean', 'Renders the child element (e.g. Link) with button styles.'],
      ['…button props', 'ComponentProps<"button">', 'type, disabled, onClick and the rest.'],
    ],
    usage: `<Button loading={isSaving} type="submit">Save changes</Button>

<Button asChild variant="outline">
  <Link href="/users">View users</Link>
</Button>`,
  },
  {
    name: 'CopyButton',
    section: 'buttons',
    from: '@/components/shared/copy-button',
    summary: 'Copies text to the clipboard and confirms with a check mark.',
    keywords: 'clipboard',
    props: [
      ['value', 'string', 'Text to copy.'],
      ['label', 'string', 'Accessible name. Default "Copy".'],
    ],
    usage: `<CopyButton value={apiKey} label="Copy API key" />`,
  },

  // Form controls
  {
    name: 'FormField',
    section: 'controls',
    from: '@/components/shared/field',
    exports: ['Field', 'FormField'],
    summary:
      'Label, hint and error wired to one control (ids, aria-describedby, aria-invalid). `FormField` connects it to React Hook Form; `Field` is the same without a form.',
    keywords: 'label error hint react hook form controller',
    props: [
      ['control', 'Control<T>', 'form.control from useForm.'],
      ['name', 'FieldPath<T>', 'Field name.'],
      ['label', 'ReactNode', 'Visible label.'],
      ['description', 'ReactNode', 'Hint under the control.'],
      ['required', 'boolean', 'Marks the label.'],
      [
        'render',
        '({ field, control }) => ReactNode',
        'Spread `control` and `field` onto the input.',
      ],
    ],
    usage: `<FormField
  control={form.control}
  name="email"
  label="Email"
  required
  render={({ field, control }) => <Input type="email" {...control} {...field} />}
/>`,
  },
  {
    name: 'Input',
    section: 'controls',
    from: '@/components/ui/input',
    exports: ['Input'],
    summary:
      'Text input. Textarea, Select, Checkbox, RadioGroup and Switch follow the same states.',
    keywords: 'text field textarea select checkbox radio switch',
    usage: `<Input placeholder="Acme Ltd" aria-invalid={!!error} />`,
  },
  {
    name: 'PasswordInput',
    section: 'controls',
    from: '@/components/shared/password-input',
    summary: 'Password field with a show/hide toggle.',
    props: [
      ['…input props', 'ComponentProps<"input">', 'Set autoComplete="new-password" on sign-up.'],
    ],
    usage: `<PasswordInput autoComplete="new-password" {...control} {...field} />`,
  },
  {
    name: 'SearchInput',
    section: 'controls',
    from: '@/components/shared/search-input',
    summary: 'Search box with a clear button. Debounce in the caller (useDebouncedValue).',
    props: [
      ['value', 'string', 'Current text.'],
      ['onValueChange', '(value: string) => void', 'Called on every keystroke.'],
    ],
    usage: `<SearchInput value={q} onValueChange={setQ} placeholder="Search users…" />`,
  },
  {
    name: 'MultiSelect',
    section: 'controls',
    from: '@/components/shared/multi-select',
    summary: 'Searchable multi-choice picker that shows the first choices as chips.',
    keywords: 'tags combobox roles',
    props: [
      ['options', '{ value, label }[]', 'Choices.'],
      ['value', 'string[]', 'Selected values.'],
      ['onValueChange', '(value: string[]) => void', ''],
      ['maxVisible', 'number', 'Chips shown before "+N". Default 2.'],
    ],
    usage: `<MultiSelect options={roleOptions} value={roles} onValueChange={setRoles} />`,
  },
  {
    name: 'DatePicker',
    section: 'controls',
    from: '@/components/shared/date-picker',
    summary: 'Single date in a popover calendar.',
    keywords: 'calendar day',
    props: [
      ['value', 'Date | undefined', ''],
      ['onValueChange', '(value?: Date) => void', ''],
      ['disabledDays', 'Matcher', 'react-day-picker matcher, e.g. { before: new Date() }.'],
    ],
    usage: `<DatePicker value={dueDate} onValueChange={setDueDate} />`,
  },
  {
    name: 'FileUpload',
    section: 'controls',
    from: '@/components/shared/file-upload',
    summary: 'Drop zone with type and size checks before anything is sent.',
    keywords: 'drag drop attachment',
    props: [
      ['value', 'File[]', 'Chosen files.'],
      ['onValueChange', '(files: File[]) => void', ''],
      ['accept', 'string', 'MIME types, e.g. "application/pdf".'],
      ['maxSize', 'number', 'Bytes per file.'],
      ['maxFiles', 'number', 'Default 1.'],
      ['progress', 'number', '0–100 while uploading.'],
    ],
    usage: `<FileUpload value={files} onValueChange={setFiles} accept="application/pdf" maxSize={5 * 1024 * 1024} />`,
  },

  // Form example
  {
    name: 'handleFormError',
    section: 'form',
    from: '@/lib/forms/server-errors',
    exports: ['handleFormError', 'applyServerErrors', 'toastApiError'],
    summary:
      'Puts the API’s field errors (400/409 `details`) on the matching form fields and focuses the first; anything else becomes a toast.',
    keywords: 'validation server error 409 conflict toast',
    usage: `const onSubmit = form.handleSubmit(async (values) => {
  try {
    await createUser(values).unwrap();
  } catch (error) {
    handleFormError(form, error, 'Couldn’t create the user');
  }
});`,
  },

  // Display
  {
    name: 'Card',
    section: 'display',
    from: '@/components/ui/card',
    exports: [
      'Card',
      'CardHeader',
      'CardTitle',
      'CardDescription',
      'CardAction',
      'CardContent',
      'CardFooter',
    ],
    summary: 'Surface for grouped content. CardAction sits top-right of the header.',
    usage: `<Card>
  <CardHeader>
    <CardTitle>Plan</CardTitle>
    <CardDescription>Renews on 1 March</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
</Card>`,
  },
  {
    name: 'Badge',
    section: 'display',
    from: '@/components/ui/badge',
    summary: 'Short status label.',
    keywords: 'status tag pill chip',
    variants: [
      {
        prop: 'variant',
        values: [
          'default',
          'solid',
          'secondary',
          'success',
          'warning',
          'info',
          'signal',
          'destructive',
          'outline',
        ],
      },
    ],
    usage: `<Badge variant="success">Active</Badge>`,
  },
  {
    name: 'UserAvatar',
    section: 'display',
    from: '@/components/shared/user-avatar',
    summary: 'Photo with an initials fallback. Pass API file URLs through apiAssetUrl.',
    keywords: 'avatar profile photo initials',
    props: [
      ['name', 'string', 'Used for initials and alt text.'],
      ['avatarUrl', 'string | null', ''],
    ],
    usage: `<UserAvatar name={user.name} avatarUrl={apiAssetUrl(user.avatarUrl)} className="size-8" />`,
  },
  {
    name: 'Tabs',
    section: 'display',
    from: '@/components/ui/tabs',
    exports: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'],
    summary:
      'Switch between views of the same thing. Accordion, Tooltip, Progress and Breadcrumb are alongside in components/ui.',
    keywords: 'accordion tooltip progress breadcrumb separator',
    usage: `<Tabs defaultValue="all">
  <TabsList>
    <TabsTrigger value="all">All</TabsTrigger>
    <TabsTrigger value="unread">Unread</TabsTrigger>
  </TabsList>
</Tabs>`,
  },
  {
    name: 'PageHeader',
    section: 'display',
    from: '@/components/shared/page-header',
    summary: 'Page title, description and actions; stacks on phones.',
    props: [
      ['title', 'ReactNode', ''],
      ['description', 'ReactNode', ''],
      ['actions', 'ReactNode', 'Buttons on the right.'],
    ],
    usage: `<PageHeader title="Users" description="People who can sign in." actions={<Button>Invite user</Button>} />`,
  },

  // Feedback
  {
    name: 'toast',
    section: 'feedback',
    from: 'sonner',
    summary: 'Short confirmation after an action. The Toaster is already mounted in AppProviders.',
    keywords: 'notification snackbar message',
    variants: [
      {
        prop: 'call',
        values: ['toast', 'toast.success', 'toast.error', 'toast.info', 'toast.warning'],
      },
    ],
    usage: `toast.success('User invited', { description: 'We emailed them a sign-up link.' });`,
  },
  {
    name: 'Alert',
    section: 'feedback',
    from: '@/components/ui/alert',
    exports: ['Alert', 'AlertTitle', 'AlertDescription'],
    summary: 'Inline message that stays on the page.',
    variants: [
      { prop: 'variant', values: ['default', 'info', 'success', 'warning', 'destructive'] },
    ],
    usage: `<Alert variant="warning">
  <TriangleAlert />
  <AlertTitle>Email not verified</AlertTitle>
  <AlertDescription>Check your inbox for the link.</AlertDescription>
</Alert>`,
  },
  {
    name: 'ConfirmDialog',
    section: 'feedback',
    from: '@/components/shared/confirm-dialog',
    summary: 'Asks before a consequential action; stays open and busy until onConfirm settles.',
    keywords: 'modal confirm delete alert dialog',
    props: [
      ['title', 'string', 'Question, e.g. "Delete this role?"'],
      ['description', 'ReactNode', 'What happens next.'],
      ['confirmLabel', 'string', 'Name the action: "Delete role", not "OK".'],
      ['destructive', 'boolean', 'Red confirm button.'],
      ['onConfirm', '() => unknown', 'Return a promise to keep the dialog busy.'],
      ['trigger | open + onOpenChange', '', 'Uncontrolled with a trigger, or controlled.'],
    ],
    usage: `<ConfirmDialog
  trigger={<Button variant="destructive">Delete role</Button>}
  title="Delete this role?"
  description="People keep their other roles."
  confirmLabel="Delete role"
  destructive
  onConfirm={() => deleteRole(id).unwrap()}
/>`,
  },
  {
    name: 'DataState',
    section: 'feedback',
    from: '@/components/shared/data-state',
    exports: ['DataState', 'LoadingState', 'EmptyState', 'ErrorState'],
    summary:
      'Picks loading, error (with retry and request id), empty or the content. The three states are also exported on their own.',
    keywords: 'loading empty error skeleton spinner retry',
    props: [
      ['isLoading', 'boolean', ''],
      ['error', '{ message?, requestId? } | null', 'Usually the RTK Query error.'],
      ['isEmpty', 'boolean', ''],
      ['onRetry', '() => unknown', 'Usually refetch.'],
      ['empty', 'ReactNode', 'Custom EmptyState.'],
    ],
    usage: `<DataState isLoading={isLoading} error={error} isEmpty={!data?.length} onRetry={refetch}>
  <List items={data} />
</DataState>`,
  },
  {
    name: 'Dialog',
    section: 'feedback',
    from: '@/components/ui/dialog',
    exports: [
      'Dialog',
      'DialogTrigger',
      'DialogContent',
      'DialogHeader',
      'DialogTitle',
      'DialogDescription',
      'DialogFooter',
    ],
    summary: 'Modal for a short task. Use Sheet (components/ui/sheet) for longer editors.',
    keywords: 'modal sheet drawer',
    usage: `<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit user</DialogTitle>
    </DialogHeader>
    …
  </DialogContent>
</Dialog>`,
  },

  // Data table
  {
    name: 'DataTable',
    section: 'data-table',
    from: '@/components/shared/data-table',
    exports: ['DataTable', 'useDataTableState'],
    summary:
      'Server-driven table: the caller fetches the page; the table renders paging, sorting, search, filters, date range, selection, column visibility, row actions and its own loading/error/empty states. `useDataTableState` holds that state, resets to page 1 on changes and debounces search into `query`.',
    keywords: 'grid list pagination sort filter',
    props: [
      [
        'columns',
        'DataTableColumn<T>[]',
        '{ id, header, cell, sortable?, hideable?, defaultHidden?, align? }',
      ],
      ['data / total', 'T[] / number', 'Current page and total rows.'],
      ['page, pageSize, onPageChange', '', 'Paging.'],
      ['sort, onSortChange', 'SortState', '{ id, desc }'],
      ['search', '{ value, onChange }', 'Optional search box.'],
      ['dateRange', '{ value, onChange, label }', 'Optional date range filter.'],
      ['filters', 'ReactNode', 'Extra filter controls.'],
      ['selection, bulkActions', '', 'Checkbox column and actions for the selection.'],
      ['rowActions', '(row) => RowAction<T>[]', 'Menu at the end of each row.'],
      ['isLoading, isFetching, error, onRetry, empty', '', 'States.'],
    ],
    usage: `const table = useDataTableState({ defaultSort: { id: 'createdAt', desc: true } });
const { data, isLoading, isFetching, error, refetch } = useListUsersQuery(table.query);

<DataTable
  caption="Users"
  columns={columns}
  data={data?.data ?? []}
  total={data?.meta.totalItems ?? 0}
  getRowId={(u) => u.id}
  page={table.page}
  pageSize={table.pageSize}
  onPageChange={table.setPage}
  onPageSizeChange={table.setPageSize}
  sort={table.sort}
  onSortChange={table.setSort}
  search={{ value: table.search, onChange: table.setSearch }}
  isLoading={isLoading}
  isFetching={isFetching}
  error={error}
  onRetry={refetch}
/>`,
  },
  {
    name: 'Pagination',
    section: 'data-table',
    from: '@/components/shared/pagination',
    summary: 'Page links and page size, for lists that are not tables.',
    props: [
      ['page, pageSize, total', 'number', ''],
      ['onPageChange', '(page) => void', ''],
      ['onPageSizeChange', '(size) => void', 'Omit to hide the size picker.'],
    ],
    usage: `<Pagination page={page} pageSize={20} total={meta.totalItems} onPageChange={setPage} />`,
  },

  // Patterns
  {
    name: 'PhoneInput',
    section: 'patterns',
    from: '@/components/shared/phone-input',
    summary:
      'Country picker plus number, emitting E.164 (+4930123456). Country names come from Intl, so no phone library is bundled. Validate with phoneSchema.',
    keywords: 'telephone mobile international country dial code e164',
    props: [
      ['value', 'string', 'E.164 or empty.'],
      ['onValueChange', '(value: string) => void', ''],
      ['defaultCountry', 'string', 'ISO code shown when empty. Default "US".'],
      ['locale', 'string', 'Language for country names.'],
    ],
    usage: `// schema: phone: phoneSchema.optional()
<FormField
  control={form.control}
  name="phone"
  label="Phone"
  render={({ field, control }) => (
    <PhoneInput {...control} value={field.value ?? ''} onValueChange={field.onChange} defaultCountry="GB" />
  )}
/>`,
  },
  {
    name: 'OtpInput',
    section: 'patterns',
    from: '@/components/shared/otp-input',
    summary:
      'One-time code drawn as boxes over one real input, so paste, SMS autofill and screen readers work. Validate with otpSchema.',
    keywords: 'one time code 2fa mfa verification pin',
    props: [
      ['value', 'string', ''],
      ['onValueChange', '(value: string) => void', 'Gets digits only.'],
      ['onComplete', '(value: string) => void', 'Called when every box is filled.'],
      ['length', 'number', 'Default 6.'],
      ['alphanumeric', 'boolean', 'Allow letters (uppercased).'],
    ],
    usage: `<OtpInput value={code} onValueChange={setCode} onComplete={(c) => verify(c)} />`,
  },
  {
    name: 'ImageUpload',
    section: 'patterns',
    from: '@/components/shared/image-upload',
    summary:
      'One image with live preview: choose, replace or remove. Return the upload promise from onFileSelect; the preview stays until it settles.',
    keywords: 'avatar photo picture logo preview',
    variants: [{ prop: 'shape', values: ['square', 'circle'] }],
    props: [
      ['value', 'string | null', 'URL of the stored image.'],
      ['onFileSelect', '(file: File) => unknown', 'Upload here; return the promise.'],
      ['onRemove', '() => unknown', 'Omit to hide Remove.'],
      ['accept, maxSize', 'string, number', 'Checked before upload.'],
      ['busy', 'boolean', 'External work, e.g. removing.'],
      ['fallback', 'ReactNode', 'Shown with no image (initials).'],
    ],
    usage: `<ImageUpload
  label="Profile photo"
  value={apiAssetUrl(user.avatarUrl)}
  onFileSelect={(file) => uploadAvatar(file).unwrap()}
  onRemove={() => removeAvatar().unwrap()}
  accept="image/png,image/jpeg,image/webp"
  maxSize={2 * 1024 * 1024}
  shape="circle"
/>`,
  },
  {
    name: 'StatCard',
    section: 'patterns',
    from: '@/components/shared/stat-card',
    summary: 'One headline number with a loading skeleton; `href` makes the card a link.',
    keywords: 'statistics kpi metric dashboard number',
    props: [
      ['label', 'string', ''],
      ['value', 'ReactNode', 'Format it first (formatNumber).'],
      ['icon', 'LucideIcon', ''],
      ['description', 'ReactNode', 'Small print under the number.'],
      ['change', '{ value, tone? }', 'Badge, e.g. { value: "+12%", tone: "success" }.'],
      ['loading', 'boolean', ''],
      ['href', 'string', ''],
    ],
    usage: `<StatCard label="Active users" value={formatNumber(active)} icon={UserCheck} loading={isLoading} href="/users?status=ACTIVE" />`,
  },
  {
    name: 'DateRangePicker',
    section: 'patterns',
    from: '@/components/shared/date-picker',
    exports: ['DateRangePicker', 'DATE_RANGE_PRESETS', 'formatDateRange'],
    summary: 'Date range with quick presets; two months on wide screens, one on phones.',
    keywords: 'calendar from to period filter',
    props: [
      ['value', 'DateRange | undefined', '{ from, to }'],
      ['onValueChange', '(range?: DateRange) => void', ''],
      ['placeholder', 'string', 'Default "Any date".'],
    ],
    usage: `<DateRangePicker value={range} onValueChange={setRange} />`,
  },
  {
    name: 'exportCsv',
    section: 'patterns',
    from: '@/lib/csv',
    exports: ['exportCsv', 'toCsv', 'downloadCsv'],
    summary:
      'Downloads rows as CSV that Excel opens correctly (BOM, RFC 4180 quoting). Cells starting with = + - @ are prefixed so they can’t run as formulas.',
    keywords: 'export download spreadsheet excel',
    props: [
      ['filename', 'string', '".csv" is added if missing.'],
      ['rows', 'T[]', ''],
      ['columns', '{ header, value: (row) => unknown }[]', ''],
    ],
    usage: `exportCsv('users', selectedUsers, [
  { header: 'Name', value: (u) => u.name },
  { header: 'Email', value: (u) => u.email },
  { header: 'Status', value: (u) => u.status },
]);`,
  },
  {
    name: 'useUnsavedChanges',
    section: 'patterns',
    from: '@/hooks/use-unsaved-changes',
    summary:
      'Warns before closing the tab or following an in-app link while a form has unsaved changes.',
    keywords: 'dirty form leave navigation beforeunload prompt',
    props: [
      ['when', 'boolean', 'Usually form.formState.isDirty.'],
      ['message', 'string', 'Text for the in-app confirm.'],
    ],
    usage: `useUnsavedChanges(form.formState.isDirty && !form.formState.isSubmitting);`,
  },

  // Permissions
  {
    name: 'Can',
    section: 'access',
    from: '@/components/auth',
    exports: ['Can', 'RequirePermission'],
    summary:
      'Shows children only to users with the permission(s). RequirePermission renders the 403 page instead. Both are display-only: the API checks every request again.',
    keywords: 'permission authorization rbac role guard 403 forbidden',
    props: [
      ['permission', 'string | string[]', 'e.g. "users:create".'],
      ['mode', '"all" | "any"', 'Default "all".'],
      ['fallback', 'ReactNode', 'Can only. Default nothing.'],
    ],
    usage: `<Can permission="users:create">
  <Button>Invite user</Button>
</Can>

// page.tsx
<RequirePermission permission="users:read"><UsersPage /></RequirePermission>`,
  },
  {
    name: 'usePermissions',
    section: 'access',
    from: '@/hooks/use-auth',
    exports: ['usePermissions', 'useAuth'],
    summary:
      'can() / canAny() for conditional logic, e.g. disabling a menu item. useAuth() gives the session status and user.',
    keywords: 'permission session user current authenticated',
    usage: `const { can } = usePermissions();
const { user } = useAuth();

const actions = [can('users:update') && editAction].filter(Boolean);`,
  },
  {
    name: 'AuthGuard',
    section: 'access',
    from: '@/components/auth',
    exports: ['AuthGuard', 'GuestGuard'],
    summary:
      'AuthGuard restores the session and sends signed-out visitors to /login?next=…; GuestGuard sends signed-in users away from sign-in pages. Already applied by the (admin) and (auth) layouts.',
    keywords: 'protected route redirect login session',
    usage: `// app/(admin)/layout.tsx
<AuthGuard>
  <AppShell>{children}</AppShell>
</AuthGuard>`,
  },
];
