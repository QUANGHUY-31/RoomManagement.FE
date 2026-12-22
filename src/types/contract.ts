export interface Tenant {
  id: number;
  name: string;
  phone: string;
  cccd?: string;
}

export interface Contract {
  id: number;
  roomId: number;
  primaryTenantId: number;
  startDate: string;
  endDate: string | null;
}

export interface ContractSummary {
  id: number;
  roomId: number;
  roomNumber: string;
  roomPrice: number;
  primaryTenantId: number;
  primaryTenantName: string;
  totalTenants: number;
  startDate: string;
  endDate: string | null;
  status: "Active" | "Ended";
  isActive: boolean;
  tenants: Tenant[];
}

export interface ContractDetailModel {
  id: number;
  roomNumber: string;
  roomPrice: number;
  tenants: Tenant[];
  primaryTenant: Tenant;
  startDate: string;
  endDate: string | null;
  isActive: boolean;
}

export interface ContractDetailResponse {
  id: number;
  status: string;
  startDate: string;
  endDate: string | null;
  room?: {
    id: number;
    roomNumber: string;
    price: number;
  };
  primaryTenant?: Tenant;
  tenants?: Tenant[];
}

export interface CreateContractRequest {
  roomId: number;
  primaryTenantId: number;
  tenantIds: number[];
  startDate: string;
  endDate: string;
}

export interface UpdateContractTenantsRequest {
  tenantIds: number[];
  endDate?: string;
}

export interface UpdateContractTenantsResponse {
  contractId: number;
  totalTenants: number;
  endDate: string | null;
}

export interface EndContractResponse {
  contractId: number;
  roomNumber: string;
  status: "Ended";
}
