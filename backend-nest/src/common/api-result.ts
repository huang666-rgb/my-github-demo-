// 统一响应格式，与 Spring 的 ApiResult 保持一致：{ code, message, data }
export interface ApiResult<T = unknown> {
  code: number;
  message: string;
  data: T | null;
}

export function ok<T = unknown>(data: T | null = null): ApiResult<T> {
  return { code: 200, message: 'ok', data };
}
