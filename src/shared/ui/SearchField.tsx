import { useEffect, useId, useRef } from 'react';
import { useDebouncedCallback } from '#/shared/hooks/use-debounced-callback';

interface SearchFieldProps {
  readonly label: string;
  readonly value: string;
  readonly maxLength: number;
  readonly onSearch: (value: string) => void;
}

export function SearchField({ label, value, maxLength, onSearch }: SearchFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const { schedule, isPending } = useDebouncedCallback(onSearch, 300);

  // Follows "back" and links, but never overwrites what is still being typed.
  useEffect(() => {
    if (input.current && !isPending()) input.current.value = value;
  }, [value, isPending]);

  return (
    <div className="flex flex-col items-start gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        ref={input}
        id={id}
        type="search"
        defaultValue={value}
        maxLength={maxLength}
        autoComplete="off"
        onChange={({ target }) => {
          schedule(target.value);
        }}
        className="min-h-11 w-full max-w-sm border border-line bg-panel px-3"
      />
    </div>
  );
}
