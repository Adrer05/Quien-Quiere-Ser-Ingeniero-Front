export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  lastPage: number;
}

export interface ApiResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
