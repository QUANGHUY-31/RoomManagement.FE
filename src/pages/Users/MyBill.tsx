import {
  Zap,
  Droplet,
  Receipt,
  ExternalLink,
} from "lucide-react";

import { useEffect, useState } from "react";

import type { BillStatus } from "../../types/bill";
import { Link, useLocation } from "react-router-dom";
import { billError, getMyBills, openVnPaySession } from "../../services/billService";
import { useBillData } from "../../components/bills/useBillData";
import { countdown, paymentAction, paymentMethodLabel } from "../../components/bills/paymentDisplay";

export default function MyBills() {
  const { data, loading, error, receivedAt, refresh } = useBillData(getMyBills, 5000);
  const bills = data ?? [];
  const { hash } = useLocation();
  const targetBillId = bills.find((bill) => hash === `#bill-${bill.id}`)?.id;
  const [monotonicNow, setMonotonicNow] = useState(() => performance.now());
  const [paying, setPaying] = useState<number | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setMonotonicNow(performance.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (targetBillId === undefined) return;
    const row = document.getElementById(`bill-${targetBillId}`);
    row?.scrollIntoView({ block: "center" });
    row?.focus({ preventScroll: true });
  }, [targetBillId]);

  const payOnline = async (billId: number, txnRef?: string) => {
    if (paying !== null) return;
    setPaymentError(null);

    // Open during the click so the browser can associate the new tab with the user action.
    const paymentTab = window.open("", "_blank");
    if (!paymentTab) {
      setPaymentError("Trình duyệt đã chặn tab thanh toán. Hãy cho phép mở tab mới rồi thử lại.");
      return;
    }

    paymentTab.opener = null;
    paymentTab.document.title = "Thanh toán VNPAY";
    if (paymentTab.document.body) {
      paymentTab.document.body.textContent = "Đang chuẩn bị phiên thanh toán VNPAY…";
    }
    setPaying(billId);
    try {
      const { url } = await openVnPaySession(billId, txnRef);
      if (!paymentTab.closed) paymentTab.location.replace(url);
    } catch (error) {
      paymentTab.close();
      setPaymentError(billError(error, "Không mở được phiên thanh toán VNPAY."));
    } finally {
      await refresh();
      setPaying(null);
    }
  };

  const statusColor = (
    status: BillStatus
  ) => {
    return status === "Paid"
      ? "bg-green-50 text-green-700 border-green-200"
      : "bg-amber-50 text-amber-700 border-amber-200";
  };

  const totalUnpaid = bills
    .filter((b) => b.status === "Unpaid")
    .reduce((sum, b) => sum + b.total, 0);

  const totalPaid = bills
    .filter((b) => b.status === "Paid")
    .reduce((sum, b) => sum + b.total, 0);

  if (loading)
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900 mx-auto mb-4"></div>

          <p className="text-neutral-600">
            Đang tải dữ liệu hóa đơn...
          </p>
        </div>
      </div>
    );

  if (error && !data)
    return (
      <div className="p-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">
            ❌ {error}
          </p>
        </div>
      </div>
    );

  return (
    <div className="p-8">
      {(paymentError || error) && <p role="alert" className="mb-4 text-red-700">{paymentError ?? error}</p>}
      {/* HEADER */}
      <div className="mb-8">
        <h2 className="text-neutral-900 mb-1">
          Hóa đơn của tôi
        </h2>

        <p className="text-neutral-600">
          {bills.length} hóa đơn
        </p>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-amber-50 rounded-lg">
              <Receipt
                size={20}
                className="text-amber-600"
              />
            </div>

            <div className="text-sm text-neutral-600">
              Chưa thanh toán
            </div>
          </div>

          <div className="text-2xl font-semibold text-neutral-900 mb-1">
            {totalUnpaid.toLocaleString(
              "vi-VN"
            )}
            ₫
          </div>

          <div className="text-sm text-neutral-600">
            {
              bills.filter(
                (b) =>
                  b.status ===
                  "Unpaid"
              ).length
            }{" "}
            hóa đơn
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Receipt
                size={20}
                className="text-green-600"
              />
            </div>

            <div className="text-sm text-neutral-600">
              Đã thanh toán
            </div>
          </div>

          <div className="text-2xl font-semibold text-neutral-900 mb-1">
            {totalPaid.toLocaleString(
              "vi-VN"
            )}
            ₫
          </div>

          <div className="text-sm text-neutral-600">
            {
              bills.filter(
                (b) =>
                  b.status ===
                  "Paid"
              ).length
            }{" "}
            hóa đơn
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50">
              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Phòng
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Tháng
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Tiền phòng
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Điện
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Nước
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Dịch vụ
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Tổng tiền
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">
                Trạng thái
              </th>

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700">Thanh toán</th>
            </tr>
          </thead>

          <tbody>
            {bills.map((bill) => {
              const now = Date.parse(bill.serverTime) + Math.max(0, monotonicNow - (receivedAt ?? monotonicNow));
              const action = paymentAction(bill, now);
              const pendingTxnRef = action.pending ? bill.latestVnPay?.txnRef : undefined;
              const paymentButtonLabel = pendingTxnRef ? "Tiếp tục thanh toán" : action.label;
              const usage =
                (bill.electricityNew ??
                  0) -
                (bill.electricityOld ??
                  0);

              const cost =
                usage *
                (bill.electricityPrice ??
                  0);

              return (
                <tr
                  key={bill.id}
                  id={`bill-${bill.id}`}
                  tabIndex={targetBillId === bill.id ? -1 : undefined}
                  className={`border-b border-neutral-100 transition-colors ${targetBillId === bill.id ? "bg-blue-50" : "hover:bg-neutral-50"}`}
                >
                  <td className="px-6 py-4">
                    <div className="font-medium text-neutral-900">
                      Phòng{" "}
                      {bill.roomNumber}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-neutral-900">
                      {bill.monthYear}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-neutral-900">
                      {(
                        bill.price ??
                        0
                      ).toLocaleString(
                        "vi-VN"
                      )}
                      ₫
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-start gap-2">
                      <Zap
                        size={14}
                        className="text-amber-600 mt-0.5"
                      />

                      <div>
                        <div className="text-sm text-neutral-900">
                          {usage} kWh
                        </div>

                        <div className="text-xs text-neutral-600">
                          {cost.toLocaleString(
                            "vi-VN"
                          )}
                          ₫
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-start gap-2">
                      <Droplet
                        size={14}
                        className="text-blue-600 mt-0.5"
                      />

                      <div className="text-sm text-neutral-900">
                        {(
                          bill.waterPrice ??
                          0
                        ).toLocaleString(
                          "vi-VN"
                        )}
                        ₫
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-neutral-900">
                      {(
                        bill.servicePrice ??
                        0
                      ).toLocaleString(
                        "vi-VN"
                      )}
                      ₫
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="font-semibold text-neutral-900">
                      {bill.total.toLocaleString(
                        "vi-VN"
                      )}
                      ₫
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div
                      className={`inline-flex px-2 py-1 rounded border text-xs font-medium ${statusColor(
                        bill.status
                      )}`}
                    >
                      {bill.status ===
                      "Paid"
                        ? "Đã thanh toán"
                        : "Chưa thanh toán"}
                    </div>
                    {bill.paymentMethod && <p className="mt-1 text-xs text-neutral-600">{paymentMethodLabel[bill.paymentMethod]}</p>}
                  </td>
                  <td className="px-6 py-4 min-w-52 text-sm">
                    {bill.needsReconciliation && <p className="mb-1 text-amber-800">Có giao dịch cần đối soát</p>}
                    {bill.status === "Unpaid" && (
                      <div className="space-y-1">
                        {pendingTxnRef && (
                          <>
                            <Link className="text-amber-800 underline" to={"/payment-result?txnRef=" + encodeURIComponent(pendingTxnRef)}>
                              Đang chờ xác nhận
                            </Link>
                            <p className="tabular-nums text-neutral-600">Phiên hết hạn sau {countdown(action.pendingSeconds)}</p>
                          </>
                        )}
                        <button
                          type="button" disabled={paying !== null} onClick={() => void payOnline(bill.id, pendingTxnRef)}
                          className="inline-flex items-center gap-2 rounded bg-neutral-900 px-3 py-2 text-white disabled:opacity-50"
                        >
                          {paying === bill.id ? "Đang chuyển đến VNPAY…" : paymentButtonLabel}
                          <ExternalLink size={14} aria-hidden="true" />
                          <span className="sr-only"> (mở tab mới)</span>
                        </button>
                        {!action.pending && action.retrySeconds > 0 && (
                          <p className="tabular-nums text-neutral-600">Thời gian thử lại {countdown(action.retrySeconds)}</p>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
