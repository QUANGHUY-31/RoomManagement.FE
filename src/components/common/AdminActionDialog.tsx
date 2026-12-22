import type { FormEvent, ReactNode } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { cn } from "../ui/utils";

export function AdminActionDialog({
  title, description, children, onClose, onSubmit, submitLabel = "Lưu thay đổi", variant,
  loading, saving, error, loadError, check, blocked = false, allowCheck = false, closeDisabled = false, contentClassName,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel?: string;
  variant?: "destructive";
  loading: boolean;
  saving: boolean;
  error: string | null;
  loadError: string | null;
  check: () => Promise<void>;
  blocked?: boolean;
  allowCheck?: boolean;
  closeDisabled?: boolean;
  contentClassName?: string;
}) {
  const canClose = !saving && !closeDisabled;
  return (
    <Dialog open onOpenChange={(open) => { if (!open && canClose) onClose(); }}>
      <DialogContent closeDisabled={!canClose} className={cn("max-h-[90dvh] overflow-y-auto", contentClassName)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={onSubmit}>
          {loading && <p role="status" className="text-sm text-neutral-600">Đang tải dữ liệu…</p>}
          <fieldset className="min-w-0 space-y-4" disabled={loading || saving || !!loadError}>
            {children}
          </fieldset>
          {error && error !== loadError && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {loadError && <p role="alert" className="text-sm text-red-700">{loadError}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={!canClose} onClick={onClose}>Đóng</Button>
            {(loadError || allowCheck) && (
              <Button type="button" variant="outline" disabled={loading || saving} onClick={() => void check()}>
                Kiểm tra lại
              </Button>
            )}
            <Button type="submit" variant={variant} disabled={loading || saving || !!loadError || blocked}>
              {saving ? "Đang xử lý…" : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
