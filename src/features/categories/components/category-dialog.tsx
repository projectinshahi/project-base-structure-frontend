'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { FormField } from '@/components/shared/field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { handleFormError } from '@/lib/forms/server-errors';
import { nameSchema } from '@/validation/common';
import {
  type Category,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from '../categories.api';

/** Mirrors the backend's rules, so most mistakes are caught before submitting. */
const schema = z.object({
  name: nameSchema,
  slug: z
    .string()
    .trim()
    .max(100, 'Use at most 100 characters')
    .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, 'Use lowercase letters, digits and single hyphens'),
  description: z.string().trim().max(500, 'Use at most 500 characters'),
  isActive: z.boolean(),
});

/** Create (no `category`) or edit one. The form mounts with the dialog, so it opens fresh. */
export function CategoryDialog({
  category,
  open,
  onOpenChange,
}: {
  category: Category | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <CategoryForm key={category?.id} category={category} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({
  category,
  onClose,
}: {
  category: Category | undefined;
  onClose: () => void;
}) {
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const form = useForm<z.input<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      description: category?.description ?? '',
      isActive: category?.isActive ?? true,
    },
  });
  const active = useWatch({ control: form.control, name: 'isActive' });

  const onSubmit = form.handleSubmit(async ({ slug, description, ...rest }) => {
    const input = { ...rest, description: description || null, ...(slug ? { slug } : {}) };
    try {
      if (category) await updateCategory({ id: category.id, ...input }).unwrap();
      else await createCategory(input).unwrap();
      toast.success(category ? 'Changes saved' : `${rest.name} is added`);
      onClose();
    } catch (error) {
      handleFormError(
        form,
        error,
        category ? 'Couldn’t save the changes' : 'Couldn’t add the category',
      );
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{category ? `Edit ${category.name}` : 'Add category'}</DialogTitle>
        <DialogDescription>
          {category ? 'Links use the slug, so change it with care.' : 'Group related items.'}
        </DialogDescription>
      </DialogHeader>
      <FormField
        control={form.control}
        name="name"
        label="Name"
        required
        render={({ field, control }) => <Input autoComplete="off" {...field} {...control} />}
      />
      <FormField
        control={form.control}
        name="slug"
        label="Slug"
        description={
          category
            ? 'Leave empty to keep the current one.'
            : 'Leave empty to create it from the name.'
        }
        render={({ field, control }) => (
          <Input autoComplete="off" spellCheck={false} {...field} {...control} />
        )}
      />
      <FormField
        control={form.control}
        name="description"
        label="Description"
        render={({ field, control }) => <Textarea rows={3} {...field} {...control} />}
      />
      <div className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3">
        <Label htmlFor="category-active" className="font-medium">
          Active
        </Label>
        <Switch
          id="category-active"
          checked={active}
          onCheckedChange={(v) => form.setValue('isActive', v, { shouldDirty: true })}
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          loading={form.formState.isSubmitting}
          disabled={Boolean(category) && !form.formState.isDirty}
        >
          {category ? 'Save changes' : 'Add category'}
        </Button>
      </DialogFooter>
    </form>
  );
}
