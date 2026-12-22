import {
  Plus,
  Search,
  Zap,
  Droplet,
  Receipt,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CreateBillModal } from "../../modals/CreateBillModal";
import type { Bill, BillStatus } from "../../types/bill";
import { getBillDetail, getBills } from "../../services/billService";
import { useBillData } from "../../components/bills/useBillData";
import { money, paymentMethodLabel } from "../../components/bills/paymentDisplay";
import CashPaymentDialog from "../../components/bills/CashPaymentDialog";
import EditBillDialog from "../../components/bills/EditBillDialog";

export default function Bills() {
  const { data, error, loading, refresh, updateData } = useBillData(getBills);
  const bills = data ?? [];
  const [filter, setFilter] = useState<"all" | BillStatus>("all");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [cashBillId, setCashBillId] = useState<number | null>(null);
  const [editBillId, setEditBillId] = useState<number | null>(null);
  const [success, setSuccess] = useState<{ message: string; billId: number; reconcile: boolean } | null>(null);

  function afterSave(saved: Bill, message: string) {
    setCashBillId(null);
    setEditBillId(null);
    updateData((current) => current.map((bill) => bill.id === saved.id ? saved : bill));
    setSuccess({ message, billId: saved.id, reconcile: saved.needsReconciliation });
    void refresh();
    void getBillDetail(saved.id).then(({ bill }) => {
      if (bill.needsReconciliation) {
        setSuccess((current) => current?.billId === saved.id ? { ...current, reconcile: true } : current);
      }
    }).catch(() => { /* Danh sách và trang chi tiết vẫn tải dữ liệu theo cơ chế hiện có. */ });
  }

  const filteredBills = bills.filter((bill) => {
    const matchesFilter =
      filter === "all" || bill.status === filter;

    const matchesSearch =
      bill.roomNumber.includes(search) ||
      bill.monthYear?.includes(search);

    return matchesFilter && matchesSearch;
  });

  const statusColor = (status: BillStatus) => {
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

  return (
    <div className="p-8">
      {success && (
        <p role="status" className="mb-4 text-sm text-green-700">
          {success.message} {success.reconcile && (
            <Link className="text-amber-800 underline" to={`/bills/${success.billId}#transactions`}>Xem giao dịch cần đối soát</Link>
          )}
        </p>
      )}
      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">❌ {error}</p>
        </div>
      )}

      {/* LOADING STATE */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900 mx-auto mb-4"></div>
            <p className="text-neutral-600">Đang tải dữ liệu hóa đơn...</p>
          </div>
        </div>
      ) : (
        <>
          {/* HEADER */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-neutral-900 mb-1">Hóa đơn</h2>
              <p className="text-neutral-600">
                {filteredBills.length} hóa đơn
              </p>
            </div>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg"
            >
              <Plus size={18} />
              Tạo hóa đơn tháng mới
            </button>
          </div>

          {/* SUMMARY */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <Receipt size={20} className="text-amber-600" />
                </div>
                <div className="text-sm text-neutral-600">
                  Chưa thanh toán
                </div>
              </div>
              <div className="text-2xl font-semibold text-neutral-900 mb-1">
                {totalUnpaid.toLocaleString("vi-VN")}₫
              </div>
              <div className="text-sm text-neutral-600">
                {
                  bills.filter((b) => b.status === "Unpaid")
                    .length
                }{" "}
                hóa đơn
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-green-50 rounded-lg">
                  <Receipt size={20} className="text-green-600" />
                </div>
                <div className="text-sm text-neutral-600">
                  Đã thanh toán
                </div>
              </div>
              <div className="text-2xl font-semibold text-neutral-900 mb-1">
                {totalPaid.toLocaleString("vi-VN")}₫
              </div>
              <div className="text-sm text-neutral-600">
                {
                  bills.filter((b) => b.status === "Paid")
                    .length
                }{" "}
                hóa đơn
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Receipt size={20} className="text-blue-600" />
                </div>
                <div className="text-sm text-neutral-600">
                  Tổng doanh thu
                </div>
              </div>
              <div className="text-2xl font-semibold text-neutral-900 mb-1">
                {(totalPaid + totalUnpaid).toLocaleString("vi-VN")}₫
              </div>
              <div className="text-sm text-neutral-600">
                Tháng này
              </div>
            </div>
          </div>

          {/* FILTER and SEARCH */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setFilter("all")}
                className={`px-4 py-2 rounded-lg transition-colors ${filter === "all"
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50"
                  }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilter("Unpaid")}
                className={`px-4 py-2 rounded-lg transition-colors ${filter === "Unpaid"
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50"
                  }`}
              >
                Chưa thanh toán
              </button>
              <button
                onClick={() => setFilter("Paid")}
                className={`px-4 py-2 rounded-lg transition-colors ${filter === "Paid"
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-50"
                  }`}
              >
                Đã thanh toán
              </button>
            </div>

            <div className="flex-1 max-w-md relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                placeholder="Tìm theo số phòng hoặc tháng..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>
          </div>

          {/* TABLE */}
          <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
            <table className="w-full ">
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
                  <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700"></th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill) => {
                  const usage = (bill.electricityNew ?? 0) - (bill.electricityOld ?? 0);
                  const cost = usage * (bill.electricityPrice ?? 0);
                  return (
                    <tr
                      key={bill.id}
                      className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-neutral-900">
                          Phòng {bill.roomNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-neutral-900">
                          {bill.monthYear}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-neutral-900">
                          {(bill.price ?? 0).toLocaleString("vi-VN")}₫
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
                                "vi-VN",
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
                            {(bill.waterPrice ?? 0).toLocaleString(
                              "vi-VN",
                            )}
                            ₫
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-neutral-900">
                          {(bill.servicePrice ?? 0).toLocaleString(
                            "vi-VN",
                          )}
                          ₫
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-neutral-900">
                          {(bill.total).toLocaleString("vi-VN")}₫
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className={`inline-flex px-2 py-1 rounded border text-xs font-medium ${statusColor(bill.status)}`}
                        >
                          {bill.status === "Paid"
                            ? "Đã thanh toán"
                            : "Chưa thanh toán"}
                        </div>
                        {bill.paymentMethod && <p className="mt-1 text-xs text-neutral-600">{paymentMethodLabel[bill.paymentMethod]}</p>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex min-w-48 flex-col items-start gap-2 text-sm">
                          <Link to={"/bills/" + bill.id} className="underline">Chi tiết #{bill.id}</Link>
                          {bill.latestVnPay?.status === "Pending" && (
                            <p className="text-amber-800">VNPAY đang chờ xác nhận</p>
                          )}
                          {bill.needsReconciliation && <p className="text-amber-800">Cần đối soát VNPAY</p>}
                          {bill.status === "Unpaid" && bill.latestVnPay?.status !== "Pending" && (
                            <button type="button" className="underline" onClick={() => { setSuccess(null); setEditBillId(bill.id); }}>
                              Sửa hóa đơn
                            </button>
                          )}
                          {bill.status === "Unpaid" && (
                            <button type="button" onClick={() => { setSuccess(null); setCashBillId(bill.id); }}
                              className="rounded bg-green-700 px-3 py-1.5 text-white hover:bg-green-800">
                              Xác nhận đã nhận tiền mặt
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                }
                )}
              </tbody>
            </table>
          </div>

          {cashBillId !== null && (
            <CashPaymentDialog key={cashBillId} billId={cashBillId} onClose={() => setCashBillId(null)} onRefresh={refresh}
              onConfirmed={(bill) => afterSave(bill, `Đã ghi nhận ${money(bill.total)} tiền mặt cho hóa đơn #${bill.id}.`)} />
          )}
          {editBillId !== null && (
            <EditBillDialog key={editBillId} billId={editBillId} onClose={() => setEditBillId(null)} onRefresh={refresh}
              onSaved={(bill) => afterSave(bill, `Đã sửa hóa đơn #${bill.id}. Tổng tiền ${money(bill.total)}.`)} />
          )}
          <CreateBillModal
            open={showCreateModal}
            onOpenChange={setShowCreateModal}
            onBillCreated={refresh}
          />
        </>
      )}
    </div>
  );
}
