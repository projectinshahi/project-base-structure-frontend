import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { OtpInput } from './otp-input';
import { PhoneInput } from './phone-input';

function Otp({ onComplete }: { onComplete: (v: string) => void }) {
  const [value, setValue] = useState('');
  return <OtpInput value={value} onValueChange={setValue} onComplete={onComplete} />;
}

function Phone({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <PhoneInput
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange(v);
      }}
      defaultCountry="DE"
      aria-label="Phone"
    />
  );
}

describe('OtpInput', () => {
  it('keeps digits only, fills from a paste and reports completion once', async () => {
    const onComplete = vi.fn();
    render(<Otp onComplete={onComplete} />);
    const input = screen.getByLabelText('One-time code');
    await userEvent.click(input);
    await userEvent.paste('12a3-456 789');
    expect(input).toHaveValue('123456');
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('123456');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
  });
});

describe('PhoneInput', () => {
  it('produces E.164 from the country and the national number', async () => {
    const onChange = vi.fn();
    render(<Phone onChange={onChange} />);
    expect(screen.getByRole('combobox', { name: /Germany \+49/ })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Phone'), '030 1234567');
    expect(onChange).toHaveBeenLastCalledWith('+49301234567');
  });

  it('a pasted international number switches the country', async () => {
    const onChange = vi.fn();
    render(<Phone onChange={onChange} />);
    await userEvent.click(screen.getByLabelText('Phone'));
    await userEvent.paste('+39 06 1234 5678');
    expect(onChange).toHaveBeenLastCalledWith('+390612345678'); // Italy keeps the 0
    expect(screen.getByRole('combobox', { name: /Italy \+39/ })).toBeInTheDocument();
  });

  it('follows a value set from outside', () => {
    const { rerender } = render(<PhoneInput value="" onValueChange={vi.fn()} aria-label="P" />);
    rerender(<PhoneInput value="+4930123456" onValueChange={vi.fn()} aria-label="P" />);
    expect(screen.getByLabelText('P')).toHaveValue('30123456');
    rerender(<PhoneInput value="" onValueChange={vi.fn()} aria-label="P" />);
    expect(screen.getByLabelText('P')).toHaveValue('');
  });
});
