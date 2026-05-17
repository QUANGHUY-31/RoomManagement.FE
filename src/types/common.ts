export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface Pagination<T> {
  items: T[];
  total: number;
}