import axiosClient from "../api/axiosClient";
import type { RoomListResponse, RoomDetailResponse, CreateRoomRequest } from "../types/room";

/* ================= GET ================= */

// Lấy danh sách phòng — có thể filter theo status
export const getRooms = async (status?: "Empty" | "Occupied") => {
  const res = await axiosClient.get<RoomListResponse[]>("/rooms", {
    params: status ? { status } : undefined, // ✅ ?status=Empty nếu có
  });
  return res.data;
};

// Lấy chi tiết phòng
export const getRoomDetail = async (id: string) => {
  const res = await axiosClient.get<RoomDetailResponse>(`/rooms/${id}`);
  return res.data;
};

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