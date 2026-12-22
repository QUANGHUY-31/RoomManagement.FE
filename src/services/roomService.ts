import axiosClient from "../api/axiosClient";
import type {
  RoomListResponse, RoomDetailResponse, CreateRoomRequest, UpdateRoomRequest, UpdateRoomResponse, RoomImageItem,
} from "../types/room";

/* ================= GET ================= */

// Lấy danh sách phòng — có thể filter theo status
export const getRooms = async (status?: "Empty" | "Occupied") => {
  const res = await axiosClient.get<RoomListResponse[]>("/rooms", {
    params: status ? { status } : undefined, // ✅ ?status=Empty nếu có
  });
  return res.data;
};

// Lấy chi tiết phòng
export const getRoomDetail = async (id: number | string) => {
  const res = await axiosClient.get<RoomDetailResponse>(`/rooms/${id}`);
  return res.data;
};

export const updateRoom = async (id: number, data: UpdateRoomRequest) => {
  const res = await axiosClient.put<UpdateRoomResponse>(`/rooms/${id}`, data);
  return res.data;
};

export async function uploadRoomImages(roomId: number, files: File[]) {
  const body = new FormData();
  for (const file of files) body.append("files", file);
  const { data } = await axiosClient.post<RoomImageItem[]>(`/rooms/images/${roomId}`, body);
  return data;
}

export async function replaceRoomImage(roomId: number, imageId: number, file: File) {
  const body = new FormData();
  body.append("file", file);
  const { data } = await axiosClient.put<RoomImageItem>(`/rooms/${roomId}/images/${imageId}`, body);
  return data;
}

export async function deleteRoomImage(roomId: number, imageId: number) {
  await axiosClient.delete(`/rooms/${roomId}/images/${imageId}`);
}

export async function setMainRoomImage(imageId: number) {
  await axiosClient.put(`/rooms/images/${imageId}/set-main`);
}

// Xóa phòng
export const deleteRoom = async (id: number) => {
  await axiosClient.delete(`/rooms/${id}`);
};

/* ================= CREATE ================= */

export const createRoom = async (data: CreateRoomRequest) => {
  const res = await axiosClient.post("/rooms", data);
  return res.data;
};
// User dành cho người dùng
export const getMyRoom = async () => {
  const res = await axiosClient.get("/rooms/my-room");

  return res.data;
};
