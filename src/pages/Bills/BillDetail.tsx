import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CashPaymentDialog from "../../components/bills/CashPaymentDialog";
import EditBillDialog from "../../components/bills/EditBillDialog";
import { money, paymentLabel, paymentMethodLabel } from "../../components/bills/paymentDisplay";
import { useBillData } from "../../components/bills/useBillData";
import { getBillDetail } from "../../services/billService";
import { Button } from "../../components/ui/button";
import type { Bill } from "../../types/bill";

const formatDate = (value: string | null) => value
  ? new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "short", timeStyle: "medium", timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date(value))
  : "—";

export default function BillDetail() {
  const { id } = useParams();
  return <BillDetailScreen key={id} id={Number(id)} />;
}

function BillDetailScreen({ id }: { id: number }) {
  const load = useCallback((signal: AbortSignal) => getBillDetail(id, signal), [id]);
  const { data, error, loading, refresh, updateData } = useBillData(load, 5000);
  const [dialog, setDialog] = useState<"edit" | "cash" | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function afterSave(bill: Bill, message: string) {
    setDialog(null);
    setSuccess(message);
    updateData((current) => ({ ...current, bill }));
    void refresh();
  }

  return (
    <main className="space-y-4 p-8">
      <Link to="/bills" className="text-sm underline">Về danh sách hóa đơn</Link>
      <h1 className="text-2xl font-semibold">Hóa đơn #{id}</h1>
      {loading && <p role="status">Đang tải hóa đơn…</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {success && <p role="status" className="text-green-700">{success}</p>}
      {data && (
        <>
          <section className="flex flex-wrap items-start justify-between gap-4 rounded border border-neutral-200 bg-white p-5">
            <dl className="grid grid-cols-2 gap-x-8 gap-y-2">
              <dt>Phòng</dt><dd>{data.bill.roomNumber}</dd>
              <dt>Kỳ hóa đơn</dt><dd>{data.bill.monthYear}</dd>
              <dt>Tiền phòng</dt><dd>{money(data.bill.price)}</dd>
              <dt>Tiền điện</dt>
              <dd>{money((data.bill.electricityNew - data.bill.electricityOld) * data.bill.electricityPrice)}</dd>
              <dt>Tiền nước</dt><dd>{money(data.bill.waterPrice)}</dd>
              <dt>Dịch vụ</dt><dd>{money(data.bill.servicePrice)}</dd>
              <dt>Tổng tiền</dt><dd className="font-semibold">{money(data.bill.total)}</dd>
              <dt>Trạng thái</dt>
              <dd>{data.bill.status === "Paid" ? "Đã thanh toán" : "Chưa thanh toán"}</dd>
              {data.bill.paymentMethod && (
                <><dt>Phương thức</dt><dd>{paymentMethodLabel[data.bill.paymentMethod]}</dd></>
              )}
              {data.bill.paidAt && <><dt>Thời điểm thanh toán</dt><dd>{formatDate(data.bill.paidAt)}</dd></>}
            </dl>
            {data.bill.status === "Unpaid" && (
              <div className="flex flex-wrap gap-2">
                {data.bill.latestVnPay?.status !== "Pending" && (
                  <Button type="button" variant="outline" onClick={() => { setSuccess(null); setDialog("edit"); }}>Sửa hóa đơn</Button>
                )}
                <Button type="button" className="bg-green-700 text-white hover:bg-green-800"
                  onClick={() => { setSuccess(null); setDialog("cash"); }}>Xác nhận đã nhận tiền mặt</Button>
              </div>
            )}
            {data.bill.latestVnPay?.status === "Pending" && (
              <p role="status" className="w-full text-sm text-amber-800">
                VNPAY đang chờ xác nhận. Kiểm tra giao dịch trước khi nhận tiền mặt.
              </p>
            )}
            {data.bill.needsReconciliation && (
              <p role="status" className="w-full font-medium text-amber-800">Có giao dịch VNPAY cần đối soát.</p>
            )}
          </section>
          <section id="transactions" className="space-y-3">
            <h2 className="text-lg font-semibold">Giao dịch thanh toán</h2>
            {data.transactions.length === 0 && <p className="text-sm text-neutral-600">Chưa có giao dịch.</p>}
            {data.transactions.map((transaction) => (
              <article key={transaction.txnRef} className="rounded border border-neutral-200 bg-white p-4 text-sm">
                <p className="font-medium">
                  {paymentMethodLabel[transaction.method]} · {money(transaction.amount)} · {paymentLabel[transaction.status]}
                </p>
                <p className="break-all">Mã tham chiếu {transaction.txnRef}</p>
                <p>Khởi tạo {formatDate(transaction.createdAt)}</p>
                {transaction.completedAt && <p>Hệ thống ghi nhận {formatDate(transaction.completedAt)}</p>}
                {transaction.expiresAt && <p>Hết hạn phiên {formatDate(transaction.expiresAt)}</p>}
                {transaction.vnPayTranNo && <p>Mã giao dịch VNPAY {transaction.vnPayTranNo}</p>}
                {transaction.bankCode && <p>Ngân hàng {transaction.bankCode}</p>}
                {transaction.gatewayPaidAt && <p>VNPAY báo thanh toán lúc {formatDate(transaction.gatewayPaidAt)}</p>}
                {transaction.gatewayResponseCode && (
                  <p>Mã kết quả / trạng thái VNPAY {transaction.gatewayResponseCode} / {transaction.gatewayTransactionStatus}</p>
                )}
                {transaction.confirmedByUserId && <p>Tài khoản xác nhận #{transaction.confirmedByUserId}</p>}
                {transaction.note && <p className="wrap-break-word">Ghi chú {transaction.note}</p>}
              </article>
            ))}
          </section>
          {dialog === "cash" && (
            <CashPaymentDialog
              billId={data.bill.id} onClose={() => setDialog(null)} onRefresh={refresh}
              onConfirmed={(bill) => afterSave(bill, `Đã ghi nhận ${money(bill.total)} tiền mặt.`)}
            />
          )}
          {dialog === "edit" && (
            <EditBillDialog billId={data.bill.id} onClose={() => setDialog(null)} onRefresh={refresh}
              onSaved={(bill) => afterSave(bill, `Đã sửa hóa đơn. Tổng tiền ${money(bill.total)}.`)} />
          )}
        </>
      )}
    </main>
  );
}
