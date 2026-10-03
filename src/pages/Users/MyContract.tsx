import {
  FileText,
  User,
  Users,
  Calendar,
  Home,
} from "lucide-react";

import { useEffect, useState } from "react";

import { getMyContract } from "../../services/contractService";

import type { ContractDetailModel } from "../../types/contract";

export default function MyContract() {
  const [contract, setContract] =
    useState<ContractDetailModel | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    setLoading(true);

    setError(null);

    getMyContract()
      .then((r) => {

        const tenants = r.primaryTenant
          ? [
            r.primaryTenant,

            ...(r.tenants || []).filter(
              (tenant: any) =>
                tenant.id !==
                r.primaryTenant?.id
            ),
          ]
          : r.tenants || [];

        const mapped: ContractDetailModel = {
          id: r.id,

          roomNumber:
            r.room?.roomNumber || "",

          roomPrice:
            r.room?.price || 0,

          tenants,

          primaryTenant:
            r.primaryTenant ||
            tenants[0] || {
              id: 0,
              name: "N/A",
              phone: "N/A",
            },

          startDate: r.startDate,

          endDate: r.endDate,

          isActive:
            r.status === "Active",
        };

        setContract(mapped);

        setLoading(false);
      })
      .catch((err) => {
        console.error(err);

        setError(
          "Không thể tải hợp đồng"
        );

        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="p-8">
        Đang tải...
      </div>
    );

  if (error)
    return (
      <div className="p-8 text-red-600">
        {error}
      </div>
    );

  if (!contract)
    return (
      <div className="p-8">
        Không có hợp đồng
      </div>
    );

  const primaryTenant =
    contract.tenants[0];

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-2">
          <FileText
            size={28}
            className="text-neutral-900"
          />

          <h2 className="text-neutral-900">
            Hợp đồng #
            {contract.id
              .toString()
              .padStart(4, "0")}
          </h2>

          <div
            className={`px-3 py-1 rounded border text-sm font-medium ${contract.isActive
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-neutral-100 text-neutral-600 border-neutral-200"
              }`}
          >
            {contract.isActive
              ? "Đang hiệu lực"
              : "Đã kết thúc"}
          </div>
        </div>

        <p className="text-neutral-600">
          Thông tin hợp đồng thuê phòng
        </p>
      </div>

      {/* INFO */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Home
                size={20}
                className="text-blue-600"
              />
            </div>

            <div className="text-sm text-neutral-600">
              Phòng
            </div>
          </div>

          <div className="text-2xl font-semibold text-neutral-900 mb-1">
            Phòng {contract.roomNumber}
          </div>

          <div className="text-sm text-neutral-600">
            {contract.roomPrice.toLocaleString(
              "vi-VN"
            )}
            ₫/tháng
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Calendar
                size={20}
                className="text-green-600"
              />
            </div>

            <div className="text-sm text-neutral-600">
              Thời hạn
            </div>
          </div>

          <div className="text-sm text-neutral-600 mb-1">
            Từ:{" "}
            {new Date(
              contract.startDate
            ).toLocaleDateString("vi-VN")}
          </div>

          <div className="text-sm text-neutral-600">
            Đến:{" "}
            {contract.endDate
              ? new Date(
                contract.endDate
              ).toLocaleDateString(
                "vi-VN"
              )
              : "—"}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-neutral-200">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Users
                size={20}
                className="text-purple-600"
              />
            </div>

            <div className="text-sm text-neutral-600">
              Số người thuê
            </div>
          </div>

          <div className="text-2xl font-semibold text-neutral-900">
            {contract.tenants.length} người
          </div>
        </div>
      </div>

      {/* PRIMARY TENANT */}
      <div className="bg-white p-6 rounded-lg border border-neutral-200 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <User
            size={20}
            className="text-neutral-900"
          />

          <h3 className="text-neutral-900">
            Người đại diện hợp đồng
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-neutral-600 mb-1">
              Họ tên
            </div>

            <div className="font-medium text-neutral-900">
              {primaryTenant.name}
            </div>
          </div>

          <div>
            <div className="text-sm text-neutral-600 mb-1">
              Số điện thoại
            </div>

            <div className="font-medium text-neutral-900">
              {primaryTenant.phone}
            </div>
          </div>

          <div>
            <div className="text-sm text-neutral-600 mb-1">
              CCCD
            </div>

            <div className="font-medium text-neutral-900">
              {primaryTenant.cccd}
            </div>
          </div>
        </div>
      </div>

      {/* TENANTS */}
      <div className="bg-white rounded-lg border border-neutral-200">
        <div className="p-6 border-b border-neutral-200">
          <div className="flex items-center gap-2">
            <Users
              size={20}
              className="text-neutral-900"
            />

            <h3 className="text-neutral-900">
              Danh sách người thuê
            </h3>
          </div>
        </div>

        <div className="divide-y divide-neutral-100">
          {contract.tenants.map(
            (tenant) => (
              <div
                key={tenant.id}
                className="p-6 grid grid-cols-3 gap-6"
              >
                <div>
                  <div className="text-sm text-neutral-600 mb-1">
                    Họ tên
                  </div>

                  <div className="font-medium text-neutral-900">
                    {tenant.name}
                  </div>

                  {tenant.id ===
                    primaryTenant.id && (
                      <div className="inline-flex px-2 py-0.5 mt-1 rounded bg-blue-50 text-blue-700 text-xs font-medium">
                        Người đại diện
                      </div>
                    )}
                </div>

                <div>
                  <div className="text-sm text-neutral-600 mb-1">
                    Số điện thoại
                  </div>

                  <div className="font-medium text-neutral-900">
                    {tenant.phone}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-neutral-600 mb-1">
                    CCCD
                  </div>

                  <div className="font-medium text-neutral-900">
                    {tenant.cccd}
                  </div>
                </div>
                <div className="mt-6 col-span-3">
                  <h3 className="font-medium mb-3">Điều khoản hợp đồng</h3>
                  <ul className="space-y-2 text-sm text-neutral-600">
                    <li>• Thanh toán tiền thuê trước ngày 5 hàng tháng</li>
                    <li>• Không gây ồn ào sau 22h00</li>
                    <li>• Không được chuyển nhượng hoặc cho thuê lại</li>
                    <li>• Thông báo trước 1 tháng khi muốn chấm dứt hợp đồng</li>
                    <li>• Chịu trách nhiệm bảo quản tài sản trong phòng</li>
                  </ul>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}