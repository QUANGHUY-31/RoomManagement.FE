import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Plus, Calculator } from "lucide-react";
import { useForm } from "react-hook-form";
import { createBill } from "../services/billService";
import { getContractSummaries } from "../services/contractService";
import type { ContractSummary } from "../types/contract";

interface CreateBillModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBillCreated?: () => void;
}

interface BillFormData {
  contractId: string;
  monthYear: string;
  electricityOld: number;
  electricityNew: number;
  electricityPrice: number;
  waterPrice: number;
  servicePrice: number;
}

export function CreateBillModal({ open, onOpenChange, onBillCreated }: CreateBillModalProps) {
  const [loading, setLoading] = useState(false);
  const [contracts, setContracts] = useState<ContractSummary[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<BillFormData>({
    defaultValues: {
      electricityPrice: 3500,
      waterPrice: 100000,
      servicePrice: 50000,
    },
  });

  useEffect(() => {
    getContractSummaries().then((data) => {
      setContracts(data.filter((c) => c.isActive));
    });
  }, []);

  const contractId = Number(watch("contractId"));
  const electricityOld = Number(watch("electricityOld")) || 0;
  const electricityNew = Number(watch("electricityNew")) || 0;
  const electricityPrice = Number(watch("electricityPrice")) || 3500;
  const waterPrice = Number(watch("waterPrice")) || 100000;
  const servicePrice = Number(watch("servicePrice")) || 50000;

  const selectedContract = contracts.find((c) => c.id === contractId);

  const roomPrice = selectedContract?.roomPrice  || 0;

  const electricityUsage = electricityNew - electricityOld;
  const electricityCost = electricityUsage * electricityPrice;
  const totalCost = roomPrice + electricityCost + waterPrice + servicePrice;

  const onSubmit = async (data: BillFormData) => {
    try {
      setLoading(true);

      await createBill({
        contractId: Number(data.contractId),
        monthYear: data.monthYear,
        electricityOld: Number(data.electricityOld),
        electricityNew: Number(data.electricityNew),
        electricityPrice: Number(data.electricityPrice),
        waterPrice: Number(data.waterPrice),
        servicePrice: Number(data.servicePrice),
        price: roomPrice,
      });

      reset();
      onOpenChange(false);
      onBillCreated?.();
    } catch (err) {
      console.error("Create bill error:", err);
      alert("Tạo hóa đơn thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b flex justify-between">
            <Dialog.Title className="text-xl font-semibold">
              Tạo hóa đơn tháng mới
            </Dialog.Title>
            <Dialog.Close>
              <X />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Chọn hợp đồng <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("contractId", { required: "Vui lòng chọn hợp đồng" })}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                >
                  <option value="">-- Chọn hợp đồng --</option>
                  {contracts.map((c) => (
                    <option key={c.id} value={c.id}>
                      Phòng {c.roomNumber} - {c.primaryTenantName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Tháng / Năm <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  type="month"
                  {...register("monthYear", { required: "Vui lòng chọn tháng / năm" })}
                />
              </div>
            </div>

            <div className="bg-neutral-50 p-4 rounded-lg space-y-4">
              <h3 className="font-medium text-neutral-900">Điện</h3>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Chỉ số cũ (kWh) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    {...register("electricityOld", {
                      required: "Bắt buộc",
                      min: { value: 0, message: "Phải ≥ 0" },
                    })}
                    placeholder="Nhập chỉ số cũ"
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  />
                  {errors.electricityOld && (
                    <p className="text-sm text-red-500 mt-1">{errors.electricityOld.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Chỉ số mới (kWh) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    {...register("electricityNew", {
                      required: "Bắt buộc",
                      min: { value: 0, message: "Phải ≥ 0" },
                    })}
                    placeholder="Nhập chỉ số mới"
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  />
                  {errors.electricityNew && (
                    <p className="text-sm text-red-500 mt-1">{errors.electricityNew.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Đơn giá (₫/kWh) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    {...register("electricityPrice", {
                      required: "Bắt buộc",
                      min: { value: 0, message: "Phải ≥ 0" },
                    })}
                    placeholder="3500"
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  />
                  {errors.electricityPrice && (
                    <p className="text-sm text-red-500 mt-1">{errors.electricityPrice.message}</p>
                  )}
                </div>
              </div>

              {electricityUsage > 0 && (
                <div className="bg-white p-3 rounded border border-neutral-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-neutral-600">Tiêu thụ: {electricityUsage} kWh</span>
                    <span className="font-semibold text-neutral-900">
                      {electricityCost.toLocaleString("vi-VN")}₫
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Tiền nước (₫) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("waterPrice", {
                    required: "Bắt buộc",
                    min: { value: 0, message: "Phải ≥ 0" },
                  })}
                  placeholder="100000"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
                {errors.waterPrice && (
                  <p className="text-sm text-red-500 mt-1">{errors.waterPrice.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Phí dịch vụ (₫) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("servicePrice", {
                    required: "Bắt buộc",
                    min: { value: 0, message: "Phải ≥ 0" },
                  })}
                  placeholder="50000"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
                {errors.servicePrice && (
                  <p className="text-sm text-red-500 mt-1">{errors.servicePrice.message}</p>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 p-6 rounded-lg text-white">
              <div className="flex items-center gap-2 mb-3">
                <Calculator size={20} />
                <h3 className="font-medium">Tổng hóa đơn</h3>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-neutral-300">Tiền phòng:</span>
                  <span className="font-medium">{roomPrice.toLocaleString("vi-VN")}₫</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-300">Tiền điện:</span>
                  <span>{electricityCost.toLocaleString("vi-VN")}₫</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-300">Tiền nước:</span>
                  <span>{waterPrice.toLocaleString("vi-VN")}₫</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-300">Phí dịch vụ:</span>
                  <span>{servicePrice.toLocaleString("vi-VN")}₫</span>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-700">
                <div className="flex justify-between items-center">
                  <span className="text-lg">Tổng cộng:</span>
                  <span className="text-2xl font-bold">{totalCost.toLocaleString("vi-VN")}₫</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
              <Dialog.Close asChild>
                <button
                  className="px-4 py-2 text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                  type="button"
                >
                  Hủy
                </button>
              </Dialog.Close>

              <button
                disabled={loading}
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
              >
                <Plus size={18} />
                {loading ? "Đang tạo..." : "Tạo"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
