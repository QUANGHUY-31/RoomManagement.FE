import { useCallback, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AdminActionDialog } from "../components/common/AdminActionDialog";
import { useAdminAction } from "../components/common/useAdminAction";
import { money } from "../components/bills/paymentDisplay";
import { getBills } from "../services/billService";
import { getContractDetail, updateEndContract } from "../services/contractService";
import type { Bill } from "../types/bill";

export function EndContractModal({ id, onClose, onEnded }: {
  id: number;
  onClose: () => void;
  onEnded: (endDate: string | null) => void;
}) {
  const loadUnpaid = useCallback(async () => (await getBills()).filter(
    (bill) => bill.contractId === id && bill.status === "Unpaid",
  ), [id]);
  const load = useCallback(async () => {
    const { data: contract } = await getContractDetail(id);
    const unpaid = contract.status === "Active" ? await loadUnpaid() : [];
    return { contract, unpaid };
  }, [id, loadUnpaid]);
  const action = useAdminAction(load, "Không kiểm tra được trạng thái hợp đồng hoặc công nợ. Hãy kiểm tra lại trước khi xác nhận.");
  const [preflightUnpaid, setPreflightUnpaid] = useState<Bill[] | null>(null);
  const [openedAt] = useState(() => new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }));
  const contract = action.record?.contract;
  const unpaid = preflightUnpaid ?? action.record?.unpaid ?? [];
  const blocked = contract?.status !== "Active" || unpaid.length > 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (blocked) return;
    void action.run(async () => {
      const latestUnpaid = await loadUnpaid();
      setPreflightUnpaid(latestUnpaid);
      if (latestUnpaid.length > 0) return;

      const endDate = new Date().toISOString();
      await updateEndContract(id, endDate);
      onEnded(endDate);
    }, "Không thể kết thúc hợp đồng. Hãy kiểm tra trạng thái trước khi thử lại.", {
      verifyUncertain: true,
      onReloaded: ({ contract: fresh }) => {
        setPreflightUnpaid(null);
        if (fresh.status === "Ended") onEnded(fresh.endDate);
      },
    });
  }

  return (
    <AdminActionDialog {...action} title="Kết thúc hợp đồng"
      description={`Hợp đồng #${String(id).padStart(4, "0")}${contract?.room ? ` · Phòng ${contract.room.roomNumber}` : ""}`}
      onClose={onClose} onSubmit={submit} submitLabel="Xác nhận kết thúc" variant="destructive" blocked={blocked}
      allowCheck={unpaid.length > 0} check={async () => { setPreflightUnpaid(null); await action.check(); }}>
      {contract?.status === "Active" && (
        <>
          <p className="text-sm">Thời điểm kết thúc là lúc bạn xác nhận (giờ Việt Nam khi mở hộp thoại {openedAt}).</p>
          <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">Phòng sẽ chuyển sang Trống ngay khi kết thúc hợp đồng.</p>
          {unpaid.length > 0 && (
            <div role="status" className="rounded-md border border-amber-200 p-3 text-sm text-amber-900">
              <p className="font-medium">Cần thanh toán {unpaid.length} hóa đơn trước khi kết thúc.</p>
              <ul className="mt-2 space-y-1">
                {unpaid.map((bill) => (
                  <li key={bill.id}>
                    <Link className="underline" to={`/bills/${bill.id}`}>Hóa đơn #{bill.id} · {bill.monthYear}</Link> · {money(bill.total)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      {contract && contract.status !== "Active" && <p role="status">Hợp đồng đã kết thúc.</p>}
    </AdminActionDialog>
  );
}
