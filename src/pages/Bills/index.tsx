import {
  Plus,
  Search,
  Zap,
  Droplet,
  Receipt,
} from "lucide-react";
import { useEffect, useState } from "react";
import { CreateBillModal } from "../../modals/CreateBillModal";
import type { Bill, BillStatus } from "../../types/bill";
import { getBills, updateBillStatus } from "../../services/billService";


export default function Bills() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [filter, setFilter] = useState<"all" | BillStatus>("all");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentLoading, setPaymentLoading] = useState<number | null>(null);

  const fetchBills = async () => {
    try {
      setLoading(true);
      setError(null);
      const billsData = await getBills();
      setBills(billsData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Lỗi tải dữ liệu hóa đơn";
      setError(errorMessage);
      console.error("Lỗi fetch hóa đơn:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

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

  const handleConfirmPayment = async (billId: number) => {
    try {
      setPaymentLoading(billId);
      await updateBillStatus(billId);
      const updatedBills = bills.map((bill) => bill.id === billId ? { ...bill, status: "Paid" as const } : bill);
      setBills(updatedBills);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Lỗi cập nhật thanh toán";
      alert(errorMessage); console.error("Lỗi thanh toán:", err);
    } finally { setPaymentLoading(null); }
  };

  const totalUnpaid = bills
    .filter((b) => b.status === "Unpaid")
    .reduce((sum, b) => sum + b.total, 0);

  const totalPaid = bills
    .filter((b) => b.status === "Paid")
    .reduce((sum, b) => sum + b.total, 0);

  return (
    <div className="p-8">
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
          <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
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
                      </td>
                      <td className="px-6 py-4">
                        {bill.status === "Unpaid" && (
                          <button
                            onClick={() => handleConfirmPayment(bill.id)}
                            disabled={paymentLoading === bill.id}
                            className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {paymentLoading === bill.id ? "Đang xử lý..." : "Xác nhận thanh toán"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                }
                )}
              </tbody>
            </table>
          </div>

          <CreateBillModal
            open={showCreateModal}
            onOpenChange={setShowCreateModal}
            onBillCreated={fetchBills}
          />
        </>
      )}
    </div>
  );
}