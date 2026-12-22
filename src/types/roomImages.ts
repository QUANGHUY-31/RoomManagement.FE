import { API_BASE_URL } from "../api/axiosClient";
import type { RoomImage, RoomImageResponse } from "../types/room";

const API_ORIGIN = new URL(API_BASE_URL).origin;

const getRawImageUrl = (image?: RoomImageResponse | null) => {
  if (!image) return "";
  if (typeof image === "string") return image;

  return (
    image.imageUrl ||
    image.url ||
    image.image ||
    image.path ||
    image.filePath ||
    ""
  );
};

export const normalizeImageUrl = (url?: string | null) => {
  const trimmed = url?.trim();
  if (!trimmed) return "";

  const normalized = trimmed.replaceAll("\\", "/");
  if (/^(https?:|data:|blob:)/i.test(normalized)) return normalized;
  if (normalized.startsWith("//")) {
    return `${window.location.protocol}${normalized}`;
  }
  if (normalized.startsWith("/")) return `${API_ORIGIN}${normalized}`;

  return `${API_ORIGIN}/${normalized}`;
};

export const normalizeRoomImages = (
  images?: RoomImageResponse[],
  mainImage?: string | null
): RoomImage[] => {
  const normalizedImages = (images || [])
    .map((image, index) => {
      const imageUrl = normalizeImageUrl(getRawImageUrl(image));
      if (!imageUrl) return null;

      return {
        imageUrl,
        isMain:
          typeof image === "object" && image !== null
            ? Boolean(image.isMain)
            : index === 0,
      };
    })
    .filter((image): image is RoomImage => Boolean(image));

  const normalizedMainImage = normalizeImageUrl(mainImage);
  if (normalizedMainImage) {
    const index = normalizedImages.findIndex((image) => image.imageUrl === normalizedMainImage);
    if (index < 0) {
      normalizedImages.unshift({ imageUrl: normalizedMainImage, isMain: true });
    } else if (index > 0) {
      normalizedImages.unshift(...normalizedImages.splice(index, 1));
    }
    return normalizedImages;
  }

  return normalizedImages.sort((a, b) =>
    a.isMain === b.isMain ? 0 : a.isMain ? -1 : 1
  );
};

export const getMainRoomImage = (
  mainImage?: string | null,
  images?: RoomImageResponse[]
) => normalizeRoomImages(images, mainImage)[0]?.imageUrl || "";
