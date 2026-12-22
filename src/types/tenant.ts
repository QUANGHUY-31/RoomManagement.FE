export interface Tenant {
  id: number;
  name: string;
  phone: string;
  cccd: string;
  createdAt: string;
  roomNumber: string | null;
}

export type UpdateTenantRequest = Pick<Tenant, "name" | "phone" | "cccd">;
export type UpdateTenantResponse = UpdateTenantRequest & Pick<Tenant, "id">;
