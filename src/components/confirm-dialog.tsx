"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { TrashIcon } from "@/components/icons";

type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm needs ConfirmProvider");
  return confirm;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const confirm = useCallback<Confirm>((next) => {
    return new Promise<boolean>((resolve) => {
      resolver.current?.(false);
      resolver.current = resolve;
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOptions(next);
    });
  }, []);

  const settle = useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (options && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!options && dialog.open) {
      dialog.close();
      if (returnFocus.current?.isConnected) returnFocus.current.focus();
      returnFocus.current = null;
    }
  }, [options]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        aria-describedby={options?.message ? "confirm-message" : undefined}
        className="m-auto w-[min(92vw,28rem)] rounded-md border border-line bg-ivory p-0 text-ink shadow-float backdrop:bg-black/40"
        onCancel={(event) => {
          event.preventDefault();
          settle(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) settle(false);
        }}
      >
        {options ? (
          <div className="flex flex-col gap-4 p-6 max-sm:p-4">
            <h2 id="confirm-title" className="font-serif text-h3 break-words">{options.title}</h2>
            {options.message ? <p id="confirm-message" className="text-muted">{options.message}</p> : null}
            <div className="mt-2 flex flex-wrap justify-end gap-3 max-sm:flex-col-reverse">
              <button ref={cancelRef} type="button" className="btn btn-secondary max-sm:w-full" onClick={() => settle(false)}>
                {options.cancelLabel ?? "Huỷ"}
              </button>
              <button type="button" className="btn btn-danger bg-danger text-white hover:bg-danger max-sm:w-full" onClick={() => settle(true)}>
                <TrashIcon />{options.confirmLabel ?? "Xoá"}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </ConfirmContext.Provider>
  );
}
