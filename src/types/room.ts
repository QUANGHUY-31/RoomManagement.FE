import type { ContractDetailModel, Tenant } from "./contract";
import type { Bill } from "./bill";

export interface RoomImage {
  imageUrl: string;
  isMain: boolean;
}

export interface RoomImageItem extends RoomImage {
  id: number;
}

export type RoomImageResponse =
  | string
  | {
      imageUrl?: string | null;
      url?: string | null;
      image?: string | null;
      path?: string | null;
      filePath?: string | null;
      isMain?: boolean | null;
    };

// ✅ Base — field chung giữa 2 page
interface RoomBase {
  id: number;
  roomNumber: string;
  price: number;
  maxOccupancy: number;
  description: string;
  status: "Occupied" | "Empty";
}
// ✅ Raw response từ GET /rooms
export interface RoomListResponse extends RoomBase {
  mainImage?: string | null;
  images?: RoomImageResponse[];
}

// ✅ List page dùng — image đơn đã map sẵn, dùng  khi tạo hợp đồng để hiển thị phòng đã chọn
export interface Room extends RoomBase {
  image: string;
}

// ✅ Detail page dùng — images array + contract + bills
export interface RoomDetailModel extends RoomBase {
  images: RoomImage[];
  contract?: ContractDetailModel | null;
  bills: Bill[];
}

// ✅ Raw response từ API — map sang RoomDetailModel trong useEffect
export interface RoomDetailResponse extends RoomBase {
  mainImage?: string | null;
  images?: RoomImageResponse[];
  imageItems?: RoomImageItem[];
  primaryTenant?: Tenant;
  tenants?: Tenant[];
  contractStartDate?: string;
  contractEndDate?: string | null;
  bills?: Bill[];
  activeContractId?: number | null;
}

// ✅ Giữ nguyên
export interface CreateRoomRequest {
  roomNumber: string;
  price: number;
  maxOccupancy: number;
  description?: string;
  imageUrls: string[];
}

export type UpdateRoomRequest = Pick<RoomBase, "price" | "maxOccupancy" | "description">;
export type UpdateRoomResponse = UpdateRoomRequest & Pick<RoomBase, "id" | "roomNumber">;
