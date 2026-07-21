/** Structured response envelope — every backend endpoint returns this shape.
 *  Final contracts will be shared later; keep ALL response typing here. */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error: ApiError | null;
  meta?: PaginationMeta;
}

export interface ApiError {
  code: string;
  message: string;
  /** field name → list of validation messages (422 responses) */
  details?: Record<string, string[]>;
}

export interface PaginationMeta {
  page: number;
  perPage: number;
  total: number;
}
