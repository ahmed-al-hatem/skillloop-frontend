import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ConfirmContext, type ConfirmFn, type ConfirmOptions } from '@/shared/lib/confirm';
import { ConfirmDialog } from './ConfirmDialog';

export type ConfirmProviderProps = {
  children: ReactNode;
};

/**
 * Renders one `ConfirmDialog` for `useConfirm()`. Mounted once in src/app/providers.tsx.
 * Only one dialog at a time: calling `confirm` while one is open resolves the earlier call `false`.
 */
export function ConfirmProvider({ children }: ConfirmProviderProps) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [open, setOpen] = useState(false);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const settle = useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
  }, []);

  const confirm = useCallback<ConfirmFn>(
    (next) => {
      settle(false);
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setOptions(next);
        setOpen(true);
      });
    },
    [settle],
  );

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) settle(false);
  };

  return (
    <ConfirmContext value={confirm}>
      {children}
      {options && (
        <ConfirmDialog
          {...options}
          open={open}
          onOpenChange={handleOpenChange}
          onConfirm={async (payload) => {
            await options.onConfirm?.(payload);
            settle(true);
          }}
        />
      )}
    </ConfirmContext>
  );
}
