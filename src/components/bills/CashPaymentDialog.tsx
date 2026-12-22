import { useCallback, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { confirmCash, getBillDetail } from "../../services/billService";
import type { Bill } from "../../types/bill";
import { AdminActionDialog } from "../common/AdminActionDialog";
import { useAdminAction } from "../common/useAdminAction";
import { Textarea } from "../ui/textarea";
import { money } from "./paymentDisplay";

export default function CashPaymentDialog({ billId, onClose, onRefresh, onConfirmed }: {
  billId: number;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onConfirmed: (bill: Bill) => void;
}) {
  const load = useCallback(async () => (await getBillDetail(billId)).bill, [billId]);
  const action = useAdminAction(load, "Không kiểm tra được hóa đơn. Hãy kiểm tra lại trước khi xác nhận.");
  const [note, setNote] = useState("");
  const [attemptedTotal, setAttemptedTotal] = useState<number | null>(null);
  const bill = action.record;
  const pending = bill?.latestVnPay?.status === "Pending";
  const totalChanged = bill && attemptedTotal !== null && attemptedTotal !== bill.total;
  const blocked = !bill || bill.status !== "Unpaid" || pending || bill.total <= 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bill || blocked || note.length > 500) return;
    void action.run(async () => {
      setAttemptedTotal(bill.total);
      const { data } = await confirmCash(bill.id, bill.total, note);
      onConfirmed({ ...bill, status: data.status, total: data.total, paymentMethod: data.method, paidAt: data.paidAt });
    }, "Không ghi nhận được thanh toán tiền mặt.", {
      verifyUncertain: true,
      onReloaded: (fresh, uncertain) => {
        if (uncertain && fresh.status === "Paid" && fresh.paymentMethod === "CASH") {
          onConfirmed(fresh);
        } else {
          void onRefresh();
        }
      },
      onMissing: () => { void onRefresh(); },
    });
  }

  return (
    <AdminActionDialog {...action} title="Xác nhận đã nhận tiền mặt"
      description={`Hóa đơn #${billId}${bill ? ` · ${money(bill.total)}` : ""}`}
      onClose={onClose} onSubmit={submit} blocked={blocked} allowCheck={pending}
      submitLabel={totalChanged ? "Xác nhận số tiền mới" : "Xác nhận đã nhận tiền mặt"}>
      {pending && (
        <p role="status" className="rounded bg-amber-50 p-3 text-sm text-amber-900">
          VNPAY đang chờ xác nhận. Hãy kiểm tra kết quả giao dịch trước khi nhận tiền mặt.
        </p>
      )}
      {bill?.status === "Paid" && <p role="status">Hóa đơn đã được thanh toán.</p>}
      {bill?.status === "Unpaid" && bill.total <= 0 && (
        <p role="alert" className="text-sm text-red-700">Số tiền xác nhận phải lớn hơn 0.</p>
      )}
      {totalChanged && bill.status === "Unpaid" && (
        <p role="status" className="rounded bg-amber-50 p-3 text-sm text-amber-900">
          Tổng tiền hiện tại là {money(bill.total)}. Kiểm tra số tiền mới trước khi xác nhận lại.
        </p>
      )}
      {bill?.needsReconciliation && (
        <p role="status" className="text-sm text-amber-800">
          Có giao dịch VNPAY cần đối soát. {!(action.saving || action.loading) && (
            <Link to={`/bills/${billId}#transactions`} onClick={onClose} className="underline">Xem giao dịch</Link>
          )}
        </p>
      )}
      {bill && (
        <label className="block space-y-1 text-sm">
          <span>Ghi chú (tùy chọn)</span>
          <Textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} rows={3}
            readOnly={bill.status === "Paid"} />
          <span className="block text-right text-neutral-600">{note.length}/500</span>
        </label>
      )}
    </AdminActionDialog>
  );
}
