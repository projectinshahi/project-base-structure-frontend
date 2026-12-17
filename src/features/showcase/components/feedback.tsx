'use client';

import { CircleCheck, FileText, Info, TriangleAlert } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Field } from '@/components/shared/field';
import { LoadingState } from '@/components/shared/loading-state';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Specimen } from './specimen';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Feedback() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Specimen label="Toast">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success('Changes saved')}>
            Success
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast.error('Payment failed', {
                description: 'The card was declined. Try another card.',
              })
            }
          >
            Error
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.info('Export started. We’ll email you the file.')}
          >
            Info
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast.promise(wait(1500), {
                loading: 'Publishing…',
                success: 'Published',
                error: 'Not published',
              })
            }
          >
            Promise
          </Button>
        </div>
      </Specimen>

      <Specimen label="Modal · confirmation · drawer">
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">Rename project</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rename project</DialogTitle>
                <DialogDescription>
                  The new name shows everywhere the project appears.
                </DialogDescription>
              </DialogHeader>
              <Field label="Project name">
                {(c) => <Input defaultValue="Spring launch" {...c} />}
              </Field>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button onClick={() => toast.success('Project renamed')}>Rename</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <ConfirmDialog
            trigger={
              <Button size="sm" variant="destructive">
                Delete project
              </Button>
            }
            title="Delete “Spring launch”?"
            description="This deletes the project and its 14 tasks. You can’t undo this."
            confirmLabel="Delete project"
            destructive
            onConfirm={async () => {
              await wait(800);
              toast.success('Project deleted');
            }}
          />
          <Sheet>
            <SheetTrigger asChild>
              <Button size="sm" variant="outline">
                Open drawer
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Order #10482</SheetTitle>
                <SheetDescription>Placed today at 09:14 · 3 items</SheetDescription>
              </SheetHeader>
              <div className="space-y-3 px-4 text-sm">
                {['Desk lamp × 2', 'Monitor arm', 'Cable tray'].map((line) => (
                  <p key={line} className="flex items-center gap-2">
                    <FileText className="size-4 text-muted-foreground" />
                    {line}
                  </p>
                ))}
              </div>
              <SheetFooter>
                <Button onClick={() => toast.success('Order marked as shipped')}>
                  Mark as shipped
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </Specimen>

      <Specimen label="Spinner · loading state">
        <div className="flex items-center gap-4">
          <Spinner className="size-5 text-primary" />
          <Spinner className="text-muted-foreground" />
        </div>
        <LoadingState label="Loading invoices…" className="py-6" />
      </Specimen>

      <Specimen label="Alert" className="md:col-span-2 xl:col-span-3">
        <div className="grid gap-3 lg:grid-cols-2">
          <Alert>
            <Info />
            <AlertTitle>Scheduled maintenance</AlertTitle>
            <AlertDescription>
              Sign-in may be slow on Sunday from 02:00 to 03:00 UTC.
            </AlertDescription>
          </Alert>
          <Alert variant="success">
            <CircleCheck />
            <AlertTitle>Bank account connected</AlertTitle>
            <AlertDescription>Transactions will appear within an hour.</AlertDescription>
          </Alert>
          <Alert variant="warning">
            <TriangleAlert />
            <AlertTitle>3 seats left</AlertTitle>
            <AlertDescription>Add seats before inviting more people.</AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <TriangleAlert />
            <AlertTitle>Sync stopped</AlertTitle>
            <AlertDescription>
              The connection to your store expired. Reconnect it to resume syncing.
            </AlertDescription>
          </Alert>
        </div>
      </Specimen>

      <Specimen label="Skeleton">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
        <Skeleton className="mt-4 h-20 w-full" />
      </Specimen>

      <Specimen label="Empty state">
        <EmptyState
          className="py-6"
          title="No invoices yet"
          description="Create your first invoice to start getting paid."
          action={<Button size="sm">Create invoice</Button>}
        />
      </Specimen>

      <Specimen label="Error state · retry">
        <ErrorState className="py-6" requestId="req_01HZX4" onRetry={() => wait(1200)} />
      </Specimen>
    </div>
  );
}
