'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { DatePicker } from '@/components/shared/date-picker';
import { Field, FormField } from '@/components/shared/field';
import { FileUpload } from '@/components/shared/file-upload';
import { MultiSelect } from '@/components/shared/multi-select';
import { PasswordInput } from '@/components/shared/password-input';
import { SearchInput } from '@/components/shared/search-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { emailSchema, nameSchema, passwordSchema } from '@/validation/common';
import { Specimen } from './specimen';

const TEAMS = [
  { value: 'finance', label: 'Finance' },
  { value: 'operations', label: 'Operations' },
  { value: 'sales', label: 'Sales' },
  { value: 'support', label: 'Support' },
  { value: 'warehouse', label: 'Warehouse' },
];

/** Buttons: every variant, size and state. */
export function Buttons() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Specimen label="Variants">
        <div className="flex flex-wrap gap-2">
          <Button>Save changes</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="link">Link</Button>
        </div>
      </Specimen>
      <Specimen label="Sizes & icons">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button>
            <Plus />
            New invoice
          </Button>
          <Button size="lg">
            Continue
            <ArrowRight />
          </Button>
          <Button size="icon" variant="outline" aria-label="Delete">
            <Trash2 />
          </Button>
        </div>
      </Specimen>
      <Specimen label="Loading">
        <div className="flex flex-wrap gap-2">
          <Button loading>Saving</Button>
          <Button variant="outline" loading>
            Exporting
          </Button>
        </div>
      </Specimen>
      <Specimen label="Disabled">
        <div className="flex flex-wrap gap-2">
          <Button disabled>Save changes</Button>
          <Button variant="outline" disabled>
            Outline
          </Button>
          <Button variant="destructive" disabled>
            Delete
          </Button>
        </div>
      </Specimen>
    </div>
  );
}

/** Individual controls in default, disabled and error states. */
export function ControlStates() {
  const [search, setSearch] = useState('');
  const [teams, setTeams] = useState<string[]>(['finance', 'sales', 'support']);
  const [date, setDate] = useState<Date>();
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Specimen label="Text input · default">
        <Field label="Company name" description="Shown on invoices and emails.">
          {(c) => <Input placeholder="Acme Ltd" {...c} />}
        </Field>
      </Specimen>
      <Specimen label="Text input · error">
        <Field label="Email" error="Enter a valid email address" required>
          {(c) => <Input type="email" defaultValue="maria@" {...c} />}
        </Field>
      </Specimen>
      <Specimen label="Text input · disabled">
        <Field label="Workspace ID" description="Set when the workspace was created.">
          {(c) => <Input defaultValue="ws_01HZX4" disabled {...c} />}
        </Field>
      </Specimen>
      <Specimen label="Password">
        <Field label="Password">
          {(c) => <PasswordInput defaultValue="correct horse" {...c} />}
        </Field>
      </Specimen>
      <Specimen label="Search">
        <SearchInput value={search} onValueChange={setSearch} placeholder="Search orders…" />
      </Specimen>
      <Specimen label="Select">
        <Field label="Currency">
          {(c) => (
            <Select defaultValue="usd">
              <SelectTrigger className="w-full" {...c}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="usd">US dollar (USD)</SelectItem>
                <SelectItem value="eur">Euro (EUR)</SelectItem>
                <SelectItem value="inr">Indian rupee (INR)</SelectItem>
              </SelectContent>
            </Select>
          )}
        </Field>
      </Specimen>
      <Specimen label="Multi-select">
        <Field label="Teams">
          {(c) => (
            <MultiSelect
              options={TEAMS}
              value={teams}
              onValueChange={setTeams}
              className="w-full"
              {...c}
            />
          )}
        </Field>
      </Specimen>
      <Specimen label="Date picker">
        <Field label="Due date">
          {(c) => <DatePicker value={date} onValueChange={setDate} {...c} />}
        </Field>
      </Specimen>
      <Specimen label="Textarea">
        <Field label="Notes">
          {(c) => <Textarea placeholder="Visible to your team only" {...c} />}
        </Field>
      </Specimen>
      <Specimen label="Checkbox · radio · switch">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Checkbox id="cb-1" defaultChecked />
            <Label htmlFor="cb-1" className="font-normal">
              Email me a weekly summary
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="cb-2" disabled />
            <Label htmlFor="cb-2" className="font-normal">
              Disabled option
            </Label>
          </div>
          <RadioGroup defaultValue="monthly" className="flex gap-5" aria-label="Billing">
            {['monthly', 'yearly'].map((v) => (
              <div key={v} className="flex items-center gap-2">
                <RadioGroupItem value={v} id={`billing-${v}`} />
                <Label htmlFor={`billing-${v}`} className="font-normal capitalize">
                  {v}
                </Label>
              </div>
            ))}
          </RadioGroup>
          <div className="flex items-center gap-2">
            <Switch id="sw-1" defaultChecked />
            <Label htmlFor="sw-1" className="font-normal">
              Two-step sign-in
            </Label>
          </div>
        </div>
      </Specimen>
      <Specimen label="File upload" className="md:col-span-2">
        <Field label="Attachments">
          {(c) => (
            <FileUpload
              value={files}
              onValueChange={setFiles}
              accept="image/png,image/jpeg,application/pdf"
              maxSize={5 * 1024 * 1024}
              maxFiles={3}
              hint="PNG, JPG or PDF, up to 5 MB each"
              {...c}
            />
          )}
        </Field>
      </Specimen>
    </div>
  );
}

const inviteSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(['admin', 'manager', 'member'], { error: 'Choose a role' }),
  teams: z.array(z.string()).min(1, 'Choose at least one team'),
  startDate: z.date({ error: 'Pick a start date' }),
  note: z.string().max(280, 'Use at most 280 characters'),
  notify: z.boolean(),
});
type InviteValues = z.input<typeof inviteSchema>;

/** A complete React Hook Form + Zod form: submit it empty to see every validation message. */
export function ExampleForm() {
  const form = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: '', email: '', password: '', teams: [], note: '', notify: true },
  });
  const onSubmit = form.handleSubmit(async (values) => {
    await new Promise((r) => setTimeout(r, 900));
    if (values.email.endsWith('@taken.com')) {
      // How server field errors (HTTP 422 details) map back onto the form.
      form.setError('email', { message: 'A member with this email already exists' });
      return;
    }
    toast.success(`Invitation sent to ${values.email}`);
    form.reset();
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-5 rounded-xl border bg-card p-5 shadow-xs sm:grid-cols-2"
    >
      <FormField
        control={form.control}
        name="name"
        label="Full name"
        required
        render={({ field, control }) => <Input autoComplete="name" {...field} {...control} />}
      />
      <FormField
        control={form.control}
        name="email"
        label="Work email"
        required
        description="Use …@taken.com to see a server-side error."
        render={({ field, control }) => (
          <Input type="email" autoComplete="email" {...field} {...control} />
        )}
      />
      <FormField
        control={form.control}
        name="password"
        label="Temporary password"
        required
        description="At least 8 characters."
        render={({ field, control }) => (
          <PasswordInput autoComplete="new-password" {...field} {...control} />
        )}
      />
      <FormField
        control={form.control}
        name="role"
        label="Role"
        required
        render={({ field, control }) => (
          <Select value={field.value ?? ''} onValueChange={field.onChange}>
            <SelectTrigger className="w-full" onBlur={field.onBlur} {...control}>
              <SelectValue placeholder="Choose a role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="manager">Manager</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
        )}
      />
      <FormField
        control={form.control}
        name="teams"
        label="Teams"
        required
        render={({ field, control }) => (
          <MultiSelect
            options={TEAMS}
            value={field.value}
            onValueChange={field.onChange}
            className="w-full"
            {...control}
          />
        )}
      />
      <FormField
        control={form.control}
        name="startDate"
        label="Start date"
        required
        render={({ field, control }) => (
          <DatePicker value={field.value} onValueChange={field.onChange} {...control} />
        )}
      />
      <FormField
        control={form.control}
        name="note"
        label="Welcome note"
        className="sm:col-span-2"
        render={({ field, control }) => (
          <Textarea rows={3} placeholder="Optional" {...field} {...control} />
        )}
      />
      <FormField
        control={form.control}
        name="notify"
        label="Send the invitation email now"
        className="sm:col-span-2"
        render={({ field, control }) => (
          <Switch checked={field.value} onCheckedChange={field.onChange} {...control} />
        )}
      />
      <div className="flex flex-wrap justify-end gap-2 border-t pt-5 sm:col-span-2">
        <Button type="button" variant="ghost" onClick={() => form.reset()}>
          Reset
        </Button>
        <Button type="submit" loading={form.formState.isSubmitting}>
          Send invitation
        </Button>
      </div>
    </form>
  );
}
