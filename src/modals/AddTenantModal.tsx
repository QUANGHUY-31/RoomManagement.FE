import * as Dialog from "@radix-ui/react-dialog";
import { X, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { createTenant } from "../services/tenantService";

interface AddTenantModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface TenantFormData {
  name: string;
  phone: string;
  cccd: string;
}

export function AddTenantModal({ open, onOpenChange }: AddTenantModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TenantFormData>();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (data: TenantFormData) => {
    try {
      setLoading(true);
      setError("");

      await createTenant(data);

      reset();
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-lg">
          {/* Header */}
          <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
            <Dialog.Title className="text-xl font-semibold text-neutral-900">
              Thêm khách thuê mới
            </Dialog.Title>

            <Dialog.Close className="p-2 hover:bg-neutral-100 rounded-lg">
              <X size={20} />
            </Dialog.Close>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm mb-2">
                Họ và tên <span className="text-red-500">*</span>
              </label>
              <input
                {...register("name", {
                  required: "Vui lòng nhập họ tên",
                })}
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="Nguyễn Văn A"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm mb-2">
                Số điện thoại <span className="text-red-500">*</span>
              </label>
              <input
                {...register("phone", {
                  required: "Vui lòng nhập số điện thoại",
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: "SĐT phải 10 số",
                  },
                })}
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="0901234567"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* CCCD */}
            <div>
              <label className="block text-sm mb-2">
                CCCD <span className="text-red-500">*</span>
              </label>
              <input
                {...register("cccd", {
                  required: "Vui lòng nhập CCCD",
                  pattern: {
                    value: /^[0-9]{12}$/,
                    message: "CCCD phải 12 số",
                  },
                })}
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="001234567890"
              />
              {errors.cccd && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.cccd.message}
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="text-red-500 text-sm">{error}</div>
            )}

            {/* Note */}
            <div className="bg-blue-50 p-3 rounded text-sm">
              Thông tin sẽ lưu vào hệ thống
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="px-4 py-2 hover:bg-gray-100 rounded"
                >
                  Hủy
                </button>
              </Dialog.Close>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded disabled:opacity-50"
              >
                <Plus size={18} />
                {loading ? "Đang tạo..." : "Thêm"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}