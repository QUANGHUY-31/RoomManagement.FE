import axiosClient from "../api/axiosClient";
import type { Tenant, UpdateTenantRequest, UpdateTenantResponse } from "../types/tenant";

export const getTenants = () => {
  return axiosClient.get<Tenant[]>("/tenants");
};

export const createTenant = (data: {
  name: string;
  phone: string;
  cccd: string;
}) => {
  return axiosClient.post("/tenants", data);
};

export const updateTenant = async (id: number, data: UpdateTenantRequest) => {
  const res = await axiosClient.put<UpdateTenantResponse>(`/tenants/${id}`, data);
  return res.data;
};
