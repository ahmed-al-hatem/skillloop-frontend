import { useId, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';

type IdFilterProps = {
  label: string;
  value?: string;
  onApply: (value: string | undefined) => void;
};

const uuid = z.uuid();

export function IdFilter({ label, value, onApply }: IdFilterProps) {
  const inputId = useId();
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = String(new FormData(event.currentTarget).get('id') ?? '').trim();
    if (input && !uuid.safeParse(input).success) {
      setError('أدخل معرّف UUID صالحاً');
      return;
    }

    setError(undefined);
    onApply(input || undefined);
  }

  return (
    <form className="flex items-start gap-2" onSubmit={submit}>
      <Input
        id={inputId}
        name="id"
        dir="ltr"
        aria-label={label}
        placeholder={label}
        defaultValue={value}
        error={error}
        onChange={() => setError(undefined)}
      />
      <Button variant="outline" type="submit" aria-label={`تطبيق فلتر ${label}`}>
        تطبيق
      </Button>
    </form>
  );
}
