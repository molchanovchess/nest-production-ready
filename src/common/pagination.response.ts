export interface PaginationResponse<T> {
  data: T[];
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface PaginationMeta {
  total: number;
  limit: number;
  offset: number;
}
