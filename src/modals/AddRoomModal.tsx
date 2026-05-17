import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Upload, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { createRoom } from "../services/roomService";

interface AddRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface RoomFormData {
  roomNumber: string;
  price: number;
  maxOccupancy: number;
  description?: string;
}

interface RoomImagePreview {
  file: File;
  previewUrl: string;
}

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function AddRoomModal({
  open,
  onOpenChange,
  onSuccess,
}: AddRoomModalProps) {
  const [images, setImages] = useState<RoomImagePreview[]>([]);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RoomFormData>();

  const clearImages = () => {
    setImages((prev) => {
      prev.forEach((image) => URL.revokeObjectURL(image.previewUrl));
      return [];
    });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !loading) {
      reset();
      clearImages();
    }

    onOpenChange(nextOpen);
  };

  const onSubmit = async (data: RoomFormData) => {
    try {
      setLoading(true);
      const imageUrls = await Promise.all(
        images.map((image) => fileToDataUrl(image.file))
      );

      await createRoom({
        roomNumber: data.roomNumber,
        price: Number(data.price),
        maxOccupancy: Number(data.maxOccupancy),
        description: data.description,
        imageUrls,
      });

      reset();
      clearImages();
      handleOpenChange(false);
      onSuccess?.();
    } catch (err) {
      console.error("Lỗi tạo phòng:", err);
      alert("Thêm phòng thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages = Array.from(files).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const imageToRemove = prev[index];
      if (imageToRemove) URL.revokeObjectURL(imageToRemove.previewUrl);

      return prev.filter((_, i) => i !== index);
    });
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
            <Dialog.Title className="text-xl font-semibold">
              Thêm phòng mới
            </Dialog.Title>

            <Dialog.Close className="p-2 hover:bg-neutral-100 rounded">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Số phòng <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register("roomNumber", { required: "Vui lòng nhập số phòng" })}
                  placeholder="Ví dụ: 101"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
                {errors.roomNumber && (
                  <p className="text-sm text-red-500 mt-1">{errors.roomNumber.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Giá thuê (₫/tháng) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register("price", {
                    required: "Vui lòng nhập giá thuê",
                    min: { value: 0, message: "Giá phải lớn hơn 0" },
                  })}
                  placeholder="2500000"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
                {errors.price && (
                  <p className="text-sm text-red-500 mt-1">{errors.price.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Sức chứa tối đa (người) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                {...register("maxOccupancy", {
                  required: "Vui lòng nhập sức chứa",
                  min: { value: 1, message: "Sức chứa tối thiểu là 1 người" },
                })}
                placeholder="2"
                className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
              {errors.maxOccupancy && (
                <p className="text-sm text-red-500 mt-1">{errors.maxOccupancy.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Mô tả
              </label>
              <textarea
                {...register("description")}
                rows={3}
                placeholder="Phòng đơn view đẹp, thoáng mát..."
                className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Hình ảnh phòng
              </label>

              <div className="space-y-3">
                <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-neutral-300 rounded-lg hover:border-neutral-400 transition-colors cursor-pointer">
                  <Upload size={20} className="text-neutral-600" />
                  <span className="text-sm text-neutral-600">Tải ảnh lên</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {images.map((img, index) => (
                      <div
                        key={index}
                        className="relative aspect-video rounded-lg overflow-hidden border border-neutral-200"
                      >
                        <img
                          src={img.previewUrl}
                          alt={img.file.name || `Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                        >
                          <X size={14} />
                        </button>
                        {index === 0 && (
                          <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded">
                            Ảnh chính
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-neutral-200">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="px-4 py-2 text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                >
                  Hủy
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
              >
                <Plus size={18} />
                {loading ? "Đang thêm..." : "Thêm phòng"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
