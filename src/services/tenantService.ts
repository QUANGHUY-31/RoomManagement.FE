import axiosClient from "../api/axiosClient";
import type { Tenant } from "../types/tenant";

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