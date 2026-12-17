'use client';

import { Download, MailCheck, UserCheck, Users, UserX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { type DateRange, DateRangePicker, formatDateRange } from '@/components/shared/date-picker';
import { Field } from '@/components/shared/field';
import { ImageUpload } from '@/components/shared/image-upload';
import { OtpInput } from '@/components/shared/otp-input';
import { PhoneInput } from '@/components/shared/phone-input';
import { StatCard } from '@/components/shared/stat-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { exportCsv } from '@/lib/csv';
import { formatNumber, initials } from '@/lib/format';
import { isE164 } from '@/lib/phone';
import { demoMembers } from '../demo-data';
import { Specimen } from './specimen';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function Patterns() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <PhoneDemo />
      <OtpDemo />
      <ImageDemo />
      <DateRangeDemo />
      <StatsDemo />
      <CsvDemo />
      <UnsavedDemo />
    </div>
  );
}

function PhoneDemo() {
  const [phone, setPhone] = useState('');
  const invalid = phone !== '' && !isE164(phone);
  return (
    <Specimen label="PhoneInput">
      <Field
        label="Mobile number"
        description={phone ? `Stored as ${phone}` : 'Pick a country, then type the number.'}
        error={invalid ? 'Enter a complete phone number' : undefined}
      >
        {(control) => (
          <PhoneInput {...control} value={phone} onValueChange={setPhone} defaultCountry="DE" />
        )}
      </Field>
    </Specimen>
  );
}

function OtpDemo() {
  const [code, setCode] = useState('');
  return (
    <Specimen label="OtpInput">
      <div className="space-y-3">
        <OtpInput
          value={code}
          onValueChange={setCode}
          onComplete={(c) => toast.success(`Code ${c} entered`)}
        />
        <p className="text-[0.8125rem] text-muted-foreground">
          Paste “123-456” to see non-digits dropped.
        </p>
      </div>
    </Specimen>
  );
}

function ImageDemo() {
  const [url, setUrl] = useState<string | null>(null);
  // The demo keeps the "uploaded" image as an object URL; real code gets a URL from the API.
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  return (
    <Specimen label="ImageUpload · circle">
      <ImageUpload
        label="Profile photo"
        hint="PNG, JPEG or WebP, up to 2 MB. Nothing leaves your browser here."
        value={url}
        accept="image/png,image/jpeg,image/webp"
        maxSize={2 * 1024 * 1024}
        shape="circle"
        fallback={<span className="text-lg font-medium">{initials('Amara Okafor')}</span>}
        onFileSelect={async (file) => {
          await wait(800);
          setUrl(URL.createObjectURL(file));
        }}
        onRemove={() => setUrl(null)}
      />
    </Specimen>
  );
}

function DateRangeDemo() {
  const [range, setRange] = useState<DateRange | undefined>();
  return (
    <Specimen label="DateRangePicker">
      <div className="space-y-2">
        <DateRangePicker value={range} onValueChange={setRange} aria-label="Created" />
        <p className="text-[0.8125rem] text-muted-foreground">
          {formatDateRange(range) ?? 'No range selected'}
        </p>
      </div>
    </Specimen>
  );
}

function StatsDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Specimen label="StatCard" className="md:col-span-2">
      <div className="mb-3 flex items-center gap-2">
        <Switch id="stats-loading" checked={loading} onCheckedChange={setLoading} />
        <Label htmlFor="stats-loading" className="font-normal">
          Loading
        </Label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={formatNumber(1284)} icon={Users} loading={loading} />
        <StatCard
          label="Active"
          value={formatNumber(1190)}
          icon={UserCheck}
          change={{ value: '+4.2%' }}
          loading={loading}
        />
        <StatCard
          label="Inactive"
          value={formatNumber(94)}
          icon={UserX}
          change={{ value: '+3', tone: 'warning' }}
          loading={loading}
        />
        <StatCard
          label="Verified"
          value="92%"
          icon={MailCheck}
          description="of all accounts"
          loading={loading}
          href="#patterns"
        />
      </div>
    </Specimen>
  );
}

function CsvDemo() {
  return (
    <Specimen label="exportCsv">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Downloads the {demoMembers.length} sample members. One name starts with “=” to show the
          formula guard.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            exportCsv(
              'sample-members',
              [{ ...demoMembers[0]!, name: '=HYPERLINK("https://example.com")' }, ...demoMembers],
              [
                { header: 'Name', value: (m) => m.name },
                { header: 'Email', value: (m) => m.email },
                { header: 'Role', value: (m) => m.role },
                { header: 'Status', value: (m) => m.status },
                { header: 'Joined', value: (m) => m.createdAt },
              ],
            )
          }
        >
          <Download /> Export CSV
        </Button>
      </div>
    </Specimen>
  );
}

function UnsavedDemo() {
  const [saved, setSaved] = useState('Acme Ltd');
  const [name, setName] = useState(saved);
  const dirty = name !== saved;
  useUnsavedChanges(dirty);
  return (
    <Specimen label="useUnsavedChanges">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(name);
          toast.success('Changes saved');
        }}
      >
        <Field
          label="Company name"
          description={
            dirty
              ? 'Unsaved: reload the page or click a link to see the warning.'
              : 'Edit the name to turn the warning on.'
          }
        >
          {(control) => (
            <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />
          )}
        </Field>
        <Button type="submit" size="sm" disabled={!dirty}>
          Save changes
        </Button>
      </form>
    </Specimen>
  );
}
