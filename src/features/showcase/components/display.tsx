'use client';

import { CircleHelp, Receipt } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Avatar, AvatarFallback, AvatarGroup } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatCurrency, initials } from '@/lib/format';
import { Specimen } from './specimen';

const BADGES = [
  'default',
  'solid',
  'secondary',
  'success',
  'warning',
  'info',
  'signal',
  'destructive',
  'outline',
] as const;
const PEOPLE = ['Amara Okafor', 'Jonas Berg', 'Priya Nair', 'Mateo Silva'];

export function Display() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card className="md:col-span-2 xl:col-span-1">
        <CardHeader>
          <CardTitle>Invoice INV-2041</CardTitle>
          <CardDescription>Due in 6 days · Acme Ltd</CardDescription>
          <CardAction>
            <Badge variant="warning">Pending</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="font-display text-3xl font-semibold tabular">{formatCurrency(12480.5)}</p>
        </CardContent>
        <CardFooter className="gap-2">
          <Button size="sm">
            <Receipt />
            Record payment
          </Button>
          <Button size="sm" variant="ghost">
            View
          </Button>
        </CardFooter>
      </Card>

      <Specimen label="Badge">
        <div className="flex flex-wrap gap-1.5">
          {BADGES.map((v) => (
            <Badge key={v} variant={v} className="capitalize">
              {v}
            </Badge>
          ))}
        </div>
      </Specimen>

      <Specimen label="Avatar · tooltip">
        <div className="flex items-center gap-4">
          <AvatarGroup>
            {PEOPLE.map((name) => (
              <Tooltip key={name}>
                <TooltipTrigger asChild>
                  <Avatar tabIndex={0}>
                    <AvatarFallback>{initials(name)}</AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>{name}</TooltipContent>
              </Tooltip>
            ))}
          </AvatarGroup>
          <Avatar size="lg">
            <AvatarFallback className="bg-primary-soft font-medium text-primary">CS</AvatarFallback>
          </Avatar>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="icon-sm" variant="ghost" aria-label="What is a seat?">
                <CircleHelp />
              </Button>
            </TooltipTrigger>
            <TooltipContent>A seat is one person who can sign in.</TooltipContent>
          </Tooltip>
        </div>
      </Specimen>

      <Specimen label="Breadcrumbs · separator">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Sales</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Invoices</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>INV-2041</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Separator className="my-4" />
        <div className="flex h-5 items-center gap-3 text-sm text-muted-foreground">
          <span>Draft</span>
          <Separator orientation="vertical" />
          <span>Sent</span>
          <Separator orientation="vertical" />
          <span>Paid</span>
        </div>
      </Specimen>

      <Specimen label="Progress">
        <div className="space-y-4">
          {[
            { label: 'Import started', value: 8 },
            { label: 'Storage used', value: 64 },
            { label: 'Onboarding complete', value: 100 },
          ].map((p) => (
            <div key={p.label} className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span>{p.label}</span>
                <span className="text-muted-foreground tabular">{p.value}%</span>
              </div>
              <Progress value={p.value} aria-label={p.label} />
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen label="Tabs">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="settings" disabled>
              Settings
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="pt-2 text-sm text-muted-foreground">
            Revenue is up 12% on last month.
          </TabsContent>
          <TabsContent value="activity" className="pt-2 text-sm text-muted-foreground">
            3 invoices paid today.
          </TabsContent>
        </Tabs>
      </Specimen>

      <Specimen label="Accordion" className="md:col-span-2 xl:col-span-3">
        <Accordion type="single" collapsible defaultValue="a">
          <AccordionItem value="a">
            <AccordionTrigger>Who can see this workspace?</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              Everyone you invite. What each person can change depends on their role.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>Can I export my data?</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              Yes. Every table exports to CSV, and administrators can export the whole workspace.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Specimen>
    </div>
  );
}
