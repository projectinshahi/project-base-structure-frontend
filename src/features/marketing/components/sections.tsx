import { ListFilter, Mail, Palette, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { site } from '@/config/site';

const features = [
  {
    icon: ShieldCheck,
    title: 'Access that matches your org chart',
    body: 'Give each person exactly the permissions their role needs. Every sensitive change is recorded with who made it and when.',
  },
  {
    icon: ListFilter,
    title: 'Lists you can actually work with',
    body: 'Search, filter by status or date, sort any column and act on many rows at once — fast, even with thousands of records.',
  },
  {
    icon: Palette,
    title: 'Looks like your company',
    body: 'Your name, logo, colors and fonts, in light and dark mode, on every screen from phone to wide monitor.',
  },
] as const;

const steps = [
  {
    title: 'Invite your team',
    body: 'Add people by email. They set their own password from a secure link.',
  },
  {
    title: 'Decide who can do what',
    body: 'Start from the built-in roles or create your own from individual permissions.',
  },
  {
    title: 'Work from one place',
    body: 'Records, files, notifications and history live side by side, ready on any device.',
  },
] as const;

export function FeatureSection() {
  return (
    <section
      id="features"
      className="mx-auto max-w-(--content-max-width) scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 lg:py-28"
    >
      <h2 className="max-w-2xl font-display text-3xl font-semibold sm:text-4xl">
        The everyday tools, done properly.
      </h2>
      <div className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-3">
        {features.map(({ icon: Icon, title, body }) => (
          <div key={title} className="border-t pt-6">
            <Icon className="size-6 text-primary" aria-hidden />
            <h3 className="mt-5 text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StepsSection() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-y bg-card">
      <div className="mx-auto max-w-(--content-max-width) px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">
          Up and running in an afternoon.
        </h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <span className="font-display text-sm font-semibold text-primary">Step {i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SupportSection() {
  return (
    <section
      id="support"
      className="mx-auto max-w-(--content-max-width) scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-2xl border bg-primary-soft/60 px-6 py-12 sm:px-12">
        <div
          className="absolute inset-0 bg-blueprint [mask-image:linear-gradient(to_left,black,transparent_70%)]"
          aria-hidden
        />
        <div className="relative max-w-xl">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            Questions before you start?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Write to us and a person will answer within one business day.
          </p>
          <Button asChild className="mt-6">
            <a href={`mailto:${site.supportEmail}`}>
              <Mail />
              Email {site.supportEmail}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
