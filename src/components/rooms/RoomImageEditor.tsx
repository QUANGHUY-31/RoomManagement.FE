import { isAxiosError } from "axios";
import { ImageOff, ImagePlus } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { apiError } from "../../api/apiError";
import { deleteRoomImage, getRoomDetail, replaceRoomImage, setMainRoomImage, uploadRoomImages } from "../../services/roomService";
import type { RoomDetailResponse, RoomImageItem } from "../../types/room";
import { normalizeImageUrl } from "../../types/roomImages";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";

const imageFileTypes = "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif";

export function RoomImageEditor({ room, disabled, onBusyChange, onGalleryReload }: {
  room: RoomDetailResponse;
  disabled: boolean;
  onBusyChange: (busy: boolean) => void;
  onGalleryReload: (room: RoomDetailResponse) => void;
}) {
  const titleId = useId();
  const addInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacementId = useRef<number | null>(null);
  const busy = useRef(false);
  const [snapshot, setSnapshot] = useState<RoomDetailResponse | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RoomImageItem | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadError, setReloadError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const gallery = snapshot ?? room;
  const images = gallery.imageItems?.map((image) => ({ ...image, imageUrl: normalizeImageUrl(image.imageUrl) }));
  const cover = normalizeImageUrl(gallery.mainImage);
  const coverImage = images?.find((image) => image.isMain && image.imageUrl === cover) ??
    images?.find((image) => image.imageUrl === cover);
  const canEdit = !disabled && !processing && !reloadError && !!images;

  async function reloadGallery() {
    try {
      const fresh = await getRoomDetail(room.id);
      setSnapshot(fresh);
      setReloadError(null);
      onGalleryReload(fresh);
    } catch (failure) {
      setReloadError(apiError(failure, "Không tải lại được thư viện ảnh."));
    }
  }

  async function process(message: string, operation: () => Promise<void>) {
    if (busy.current || disabled) return;
    busy.current = true;
    setProcessing(message);
    onBusyChange(true);
    try {
      await operation();
    } finally {
      busy.current = false;
      setProcessing(null);
      onBusyChange(false);
    }
  }

  function mutate(label: string, operation: () => Promise<unknown>) {
    if (!canEdit) return;
    void process(`Đang ${label}…`, async () => {
      setError(null);
      setSaved(null);
      try {
        await operation();
        setSaved(`Đã ${label}.`);
      } catch (failure) {
        setError(apiError(failure, `Không thể ${label}.`));
        const status = isAxiosError(failure) ? failure.response?.status : undefined;
        const needsReload = status === 404 || status === 409 || status === undefined || status >= 500;
        if (!needsReload) return;
      }
      await reloadGallery();
    });
  }

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length) mutate("thêm ảnh", () => uploadRoomImages(room.id, files));
  }

  function replaceFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    const imageId = replacementId.current;
    event.currentTarget.value = "";
    replacementId.current = null;
    if (file && imageId !== null) mutate("thay ảnh", () => replaceRoomImage(room.id, imageId, file));
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    const { id } = pendingDelete;
    setPendingDelete(null);
    mutate("xóa ảnh", () => deleteRoomImage(room.id, id));
  }

  return (
    <section aria-labelledby={titleId} className="space-y-3 border-t border-neutral-200 pt-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 id={titleId} className="font-semibold text-neutral-900">Hình ảnh</h3>
          <p className="mt-1 text-sm text-neutral-600">Thay đổi ảnh được lưu ngay. Hỗ trợ JPEG, PNG, WebP và GIF.</p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={!canEdit} onClick={() => addInput.current?.click()}>
          <ImagePlus aria-hidden="true" /> Thêm ảnh
        </Button>
      </div>

      <input hidden ref={addInput} type="file" accept={imageFileTypes} multiple onChange={addFiles} />
      <input hidden ref={replaceInput} type="file" accept={imageFileTypes} onChange={replaceFile} />

      {processing && <p role="status" className="text-sm text-neutral-600">{processing}</p>}
      {!processing && saved && <p role="status" className="text-sm text-green-700">{saved}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {reloadError && <p role="alert" className="text-sm text-red-700">{reloadError}</p>}
      {!images && !reloadError && <p role="alert" className="text-sm text-red-700">API chi tiết phòng chưa trả danh sách ảnh có ID.</p>}
      {(reloadError || !images) && (
        <Button type="button" variant="outline" size="sm" disabled={disabled || !!processing}
          onClick={() => void process("Đang tải lại ảnh…", reloadGallery)}>
          Tải lại ảnh
        </Button>
      )}

      {images?.length === 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-dashed px-4 py-5 text-sm text-neutral-600">
          <ImageOff size={17} aria-hidden="true" /> Phòng chưa có ảnh.
        </div>
      )}

      {images && images.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {images.map((image, index) => (
            <li key={image.id} className="overflow-hidden rounded-lg border border-neutral-200">
              <div className="relative aspect-[16/9] bg-neutral-100">
                <img src={image.imageUrl} alt={`Ảnh ${index + 1} của phòng ${room.roomNumber}`} className="h-full w-full object-cover" />
                {(image.isMain || image.id === coverImage?.id) && (
                  <span className="absolute left-2 top-2 rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium text-white">
                    {image.isMain ? "Ảnh đại diện" : "Ảnh bìa hiện tại"}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 p-2.5">
                <Button type="button" variant="outline" size="sm" disabled={!canEdit} aria-label={`Thay ảnh ${index + 1}`}
                  onClick={() => { replacementId.current = image.id; replaceInput.current?.click(); }}>
                  Thay ảnh
                </Button>
                {!image.isMain && (
                  <Button type="button" variant="outline" size="sm" disabled={!canEdit}
                    aria-label={`Đặt ảnh ${index + 1} làm ảnh đại diện`}
                    onClick={() => mutate("đặt ảnh đại diện", () => setMainRoomImage(image.id))}>
                    Đặt làm ảnh đại diện
                  </Button>
                )}
                <Button type="button" variant="ghost" size="sm" className="text-red-700" disabled={!canEdit}
                  aria-label={`Xóa ảnh ${index + 1}`} onClick={() => setPendingDelete(image)}>
                  Xóa ảnh
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => { if (!open) setPendingDelete(null); }}>
        {pendingDelete && (
          <AlertDialogContent className="sm:max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle>Xóa ảnh phòng?</AlertDialogTitle>
              <AlertDialogDescription>
                {pendingDelete.id === coverImage?.id
                  ? "Ảnh bìa sẽ được cập nhật sau khi xóa ảnh này."
                  : "Ảnh này sẽ bị xóa khỏi thư viện của phòng."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <img src={pendingDelete.imageUrl} alt="Ảnh phòng đã chọn để xóa" className="max-h-56 w-full rounded-md bg-neutral-100 object-contain" />
            <AlertDialogFooter>
              <AlertDialogCancel type="button">Hủy</AlertDialogCancel>
              <AlertDialogAction type="button" className="bg-red-700 text-white hover:bg-red-800" onClick={confirmDelete}>
                Xóa ảnh
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        )}
      </AlertDialog>
    </section>
  );
}
