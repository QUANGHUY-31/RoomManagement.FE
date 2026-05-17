import axiosClient from "../api/axiosClient";
import type { Contract, ContractSummary, ContractDetailResponse, CreateContractRequest } from "../types/contract";

export const getContracts = () => {
  return axiosClient.get<Contract[]>("/contracts");
};

export const getContractDetail = (id: string) => {
  return axiosClient.get<ContractDetailResponse>(`/contracts/${id}`);
};

export const updateEndContract = (id: number) => {
  return axiosClient.put(`/contracts/end`, {
    contractId: id,
    endDate: new Date().toISOString(),
  });
};

const normalizeContractStatus = (status?: string, endDate?: string | null) => {
  if (status === "Ended") return "Ended" as const;
  if (status === "Active") return "Active" as const;
  return endDate ? "Ended" : "Active";
};

export const getContractSummaries = async (): Promise<ContractSummary[]> => {
  const { data: contracts } = await getContracts();

  return Promise.all(
    contracts.map(async (contract) => {
      const { data: detail } = await getContractDetail(contract.id.toString());
      const status = normalizeContractStatus(
        detail.status,
        detail.endDate ?? contract.endDate
      );

      return {
        id: contract.id,
        roomId: contract.roomId,
        roomNumber: detail.room?.roomNumber ?? contract.roomId.toString(),
        roomPrice: detail.room?.price ?? 0,
        primaryTenantId: contract.primaryTenantId,
        primaryTenantName:
          detail.primaryTenant?.name ?? detail.tenants?.[0]?.name ?? "—",
        totalTenants: detail.tenants?.length ?? 0,
        startDate: detail.startDate ?? contract.startDate,
        endDate: detail.endDate ?? contract.endDate,
        status,
        isActive: status === "Active",
        tenants: detail.tenants ?? [],
      };
    })
  );
};

export const createContract = (data: CreateContractRequest) => {
  return axiosClient.post("/contracts", data);
};

export const getMyContract = async () => {
  const res = await axiosClient.get("/contracts/my-contract");

  return res.data;
};
