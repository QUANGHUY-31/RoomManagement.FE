import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";

import {
  createContract,
  getContractSummaries,
} from "../services/contractService";
import { getRooms } from "../services/roomService"; // ✅ bỏ getAvailableRooms
import { getTenants } from "../services/tenantService";

interface CreateContractModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void | Promise<void>;
}

interface ContractFormData {
  roomId: string;
  primaryTenantId: string;
  startDate: string;
  endDate: string;
}

interface RoomOption {
  id: number;
  roomNumber: string;
  price?: number;
}

interface TenantOption {
  id: number;
  name: string;
  phone: string;
}

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: unknown } }).response?.data === "string"
  ) {
    return (error as { response?: { data?: string } }).response?.data;
  }
  return "Tạo hợp đồng thất bại";
};

export function CreateContractModal({
  open,
  onOpenChange,
  onCreated,
}: CreateContractModalProps) {
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [tenants, setTenants] = useState<TenantOption[]>([]);
  const [additionalTenants, setAdditionalTenants] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ContractFormData>();

  const primaryTenantId = watch("primaryTenantId");

  useEffect(() => {
    if (!open) return;

    const loadData = async () => {
      const [roomsRes, tenantsRes, contractSummaries] = await Promise.all([
        getRooms("Empty"), // ✅ thay getAvailableRooms()
        getTenants(),
        getContractSummaries(),
      ]);

      const occupiedTenantIds = new Set(
        contractSummaries
          .filter((contract) => contract.isActive)
          .flatMap((contract) => [
            contract.primaryTenantId,
            ...contract.tenants.map((tenant) => tenant.id),
          ])
      );

      setRooms(roomsRes); // ✅ bỏ .data nếu getRooms trả về array trực tiếp
      setTenants(
        tenantsRes.data.filter(
          (tenant: TenantOption) => !occupiedTenantIds.has(tenant.id)
        )
      );
    };

    loadData();
  }, [open]);

  const onSubmit = async (data: ContractFormData) => {
    try {
      setLoading(true);

      const parsedPrimaryTenantId = Number(data.primaryTenantId);
      const tenantIds = [
        parsedPrimaryTenantId,
        ...additionalTenants.filter(Boolean).map(Number),
      ];

      await createContract({
        roomId: Number(data.roomId),
        primaryTenantId: parsedPrimaryTenantId,
        tenantIds,
        startDate: data.startDate,
        endDate: data.endDate,
      });

      reset();
      setAdditionalTenants([]);
      onOpenChange(false);
      await onCreated?.();
    } catch (err) {
      console.error("Create contract error:", err);
      alert(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const addTenant = () => setAdditionalTenants([...additionalTenants, ""]);

  const removeTenant = (index: number) =>
    setAdditionalTenants(additionalTenants.filter((_, i) => i !== index));

  const updateTenant = (index: number, value: string) => {
    const updated = [...additionalTenants];
    updated[index] = value;
    setAdditionalTenants(updated);
  };

  const getSelectableAdditionalTenants = (currentTenantId: string) =>
    tenants.filter(
      (tenant) =>
        tenant.id.toString() !== primaryTenantId &&
        (tenant.id.toString() === currentTenantId ||
          !additionalTenants.includes(tenant.id.toString()))
    );

  const noAvailableTenants = tenants.length === 0;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b flex justify-between sticky top-0 bg-white">
            <Dialog.Title className="text-xl font-semibold">
              Tạo hợp đồng mới
            </Dialog.Title>
            <Dialog.Close className="p-2 hover:bg-neutral-100 rounded-lg">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Chọn phòng <span className="text-red-500">*</span>
              </label>
              <select
                {...register("roomId", { required: "Vui lòng chọn phòng" })}
                className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
              >
                <option value="">-- Chọn phòng trống --</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    Phòng {room.roomNumber} - {room.price?.toLocaleString()}₫
                  </option>
                ))}
              </select>
              {errors.roomId && <p className="text-red-500">Bắt buộc</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Khách chính <span className="text-red-500">*</span>
              </label>
              <select
                {...register("primaryTenantId", { required: "Vui lòng chọn khách" })}
                className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                disabled={noAvailableTenants}
              >
                <option value="">-- Chọn khách --</option>
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name} - {tenant.phone}
                  </option>
                ))}
              </select>
              {errors.primaryTenantId && <p className="text-red-500">Bắt buộc</p>}
              {noAvailableTenants && (
                <p className="text-sm text-amber-700 mt-2">
                  Hiện không còn khách trống để tạo hợp đồng mới.
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-neutral-700">
                  Người ở cùng
                </label>
                <button
                  type="button"
                  onClick={addTenant}
                  disabled={noAvailableTenants}
                  className="flex items-center gap-1 px-3 py-1 text-sm text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-transparent"
                >
                  <Plus size={16} /> Thêm
                </button>
              </div>

              {additionalTenants.map((tenantId, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <select
                    value={tenantId}
                    onChange={(e) => updateTenant(index, e.target.value)}
                    className="flex-1 px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                  >
                    <option value="">-- Chọn người ở cùng --</option>
                    {getSelectableAdditionalTenants(tenantId).map((tenant) => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeTenant(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Ngày bắt đầu <span className="text-red-500">*</span>
              </label>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Ngày kết thúc <span className="text-red-500">*</span>
              </label>
              <input
                className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                type="date"
                {...register("startDate", { required: true })}
              />
              <input
                className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                type="date"
                {...register("endDate", { required: true })}
              />
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-900">
                <strong>Lưu ý:</strong> Sau khi tạo hợp đồng, phòng sẽ chuyển sang
                trạng thái "Đã thuê" và bạn có thể bắt đầu tạo hóa đơn hàng tháng.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Dialog.Close asChild>
                <button
                  className="px-4 py-2 text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                  type="button"
                >
                  Hủy
                </button>
              </Dialog.Close>
              <button
                disabled={loading || noAvailableTenants}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors disabled:opacity-50"
                type="submit"
              >
                {loading ? "Đang tạo..." : "Tạo"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}