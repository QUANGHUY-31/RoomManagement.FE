import {
  Zap,
  Droplet,
  Receipt,
} from "lucide-react";

import { useEffect, useState } from "react";

import type {
  Bill,
  BillStatus,
} from "../../types/bill";

import {
  getMyBills,
} from "../../services/billService";

export default function MyBills() {
  const [bills, setBills] =
    useState<Bill[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const fetchBills = async () => {
    try {
      setLoading(true);

      setError(null);

      const billsData =
        await getMyBills();

      setBills(billsData);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Lỗi tải dữ liệu hóa đơn";

      setError(errorMessage);

      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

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

  if (error)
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
      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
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

              <th className="text-left px-6 py-3 text-sm font-medium text-neutral-700"></th>
            </tr>
          </thead>

          <tbody>
            {bills.map((bill) => {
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
                  className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors"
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