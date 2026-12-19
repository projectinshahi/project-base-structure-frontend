import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from './confirm-dialog';
import { DataTable, type DataTableColumn, toListQuery } from './data-table';
import { FormField } from './field';
import { FileUpload } from './file-upload';
import { pageWindow } from './pagination';

describe('pageWindow', () => {
  it('lists every page when there are few, and collapses gaps otherwise', () => {
    expect(pageWindow(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageWindow(1, 20)).toEqual([1, 2, '…', 20]);
    expect(pageWindow(10, 20)).toEqual([1, '…', 9, 10, 11, '…', 20]);
    expect(pageWindow(3, 20)).toEqual([1, 2, 3, 4, '…', 20]);
  });
});

describe('toListQuery', () => {
  it('maps table state to the backend list query', () => {
    expect(
      toListQuery({
        page: 2,
        pageSize: 50,
        search: '  ada ',
        sort: { id: 'createdAt', desc: true },
        dateRange: { from: new Date(2026, 0, 5), to: new Date(2026, 1, 9) },
        filters: { status: ['active', 'invited'], role: 'admin', empty: [], none: undefined },
      }),
    ).toEqual({
      page: 2,
      pageSize: 50,
      q: 'ada',
      sort: '-createdAt',
      // Whole local days, as instants: correct in every time zone.
      createdFrom: new Date(2026, 0, 5).toISOString(),
      createdTo: new Date(2026, 1, 9, 23, 59, 59, 999).toISOString(),
      status: 'active,invited',
      role: 'admin',
    });
    expect(toListQuery({ page: 1, pageSize: 20, search: '', filters: {} })).toEqual({
      page: 1,
      pageSize: 20,
    });
  });
});

describe('Button', () => {
  it('blocks clicks and announces progress while loading', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: /Save/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('FormField', () => {
  function Form({ onSubmit }: { onSubmit: (v: { email: string }) => void }) {
    const form = useForm({
      resolver: zodResolver(z.object({ email: z.email('Enter a valid email address') })),
      defaultValues: { email: '' },
    });
    return (
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormField
          control={form.control}
          name="email"
          label="Email"
          description="We never share it."
          required
          render={({ field, control }) => <Input {...field} {...control} />}
        />
        <button type="submit">Submit</button>
      </form>
    );
  }

  it('links label, hint and validation error to the control', async () => {
    const onSubmit = vi.fn();
    render(<Form onSubmit={onSubmit} />);
    const input = screen.getByRole('textbox', { name: /Email/ });
    expect(input).toHaveAccessibleDescription('We never share it.');
    expect(input).toHaveAttribute('aria-required', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email address');
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.type(input, 'ada@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com' }, expect.anything());
  });
});

describe('ConfirmDialog', () => {
  it('waits for the async action, then closes; stays open when it fails', async () => {
    let fail = true;
    const onConfirm = vi.fn(() => (fail ? Promise.reject(new Error('no')) : Promise.resolve()));
    render(
      <ConfirmDialog
        trigger={<button>Delete</button>}
        title="Delete it?"
        confirmLabel="Delete it"
        destructive
        onConfirm={onConfirm}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete it?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete it' }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();

    fail = false;
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete it' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });
});

describe('FileUpload', () => {
  function Upload() {
    const [files, setFiles] = useState<File[]>([]);
    return (
      <FileUpload
        aria-label="Attachments"
        value={files}
        onValueChange={setFiles}
        accept="image/png"
        maxSize={100}
        maxFiles={2}
      />
    );
  }

  it('adds accepted files, lists rejected ones with the reason, and removes files', async () => {
    const { container } = render(<Upload />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(input, [
      new File(['x'], 'ok.png', { type: 'image/png' }),
      new File([new Uint8Array(500)], 'big.png', { type: 'image/png' }),
    ]);
    expect(screen.getByText('ok.png')).toBeInTheDocument();
    expect(screen.getByText(/big\.png/)).toBeInTheDocument();
    expect(screen.getByText(/Larger than/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Remove ok\.png/ }));
    expect(screen.queryByText('ok.png')).not.toBeInTheDocument();
  });
});

describe('DataTable', () => {
  interface Row {
    id: string;
    name: string;
  }
  const columns: DataTableColumn<Row>[] = [
    { id: 'name', header: 'Name', sortable: true, cell: (r) => r.name },
  ];
  const rows: Row[] = [
    { id: '1', name: 'Ada' },
    { id: '2', name: 'Grace' },
  ];
  const base = {
    columns,
    getRowId: (r: Row) => r.id,
    caption: 'People',
    page: 1,
    pageSize: 20,
    onPageChange: () => undefined,
  };

  it('renders rows, cycles sorting and selects rows', async () => {
    const onSortChange = vi.fn();
    const onSelection = vi.fn();
    render(
      <DataTable
        {...base}
        data={rows}
        total={2}
        sort={undefined}
        onSortChange={onSortChange}
        selection={{ selected: new Set(), onChange: onSelection }}
        rowLabel={(r) => r.name}
      />,
    );
    const table = screen.getByRole('table', { name: 'People' });
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    await userEvent.click(within(table).getByRole('button', { name: /Name/ }));
    expect(onSortChange).toHaveBeenCalledWith({ id: 'name', desc: false });
    await userEvent.click(within(table).getByRole('checkbox', { name: /Ada/ }));
    expect(onSelection).toHaveBeenCalledWith(new Set(['1']));
  });

  it('shows the error state with retry, and the empty state', async () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <DataTable
        {...base}
        data={[]}
        total={0}
        error={{ message: 'Server down', requestId: 'req_9' }}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText('Server down')).toBeInTheDocument();
    expect(screen.getByText('req_9')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Try again/ }));
    expect(onRetry).toHaveBeenCalled();

    rerender(<DataTable {...base} data={[]} total={0} empty={{ title: 'No people yet' }} />);
    expect(screen.getByText('No people yet')).toBeInTheDocument();
  });
});
