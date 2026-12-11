export type ApiErrorCode = 'HTTP_ERROR' | 'INVALID_RESPONSE';

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;

  constructor(message: string, code: ApiErrorCode, status?: number) {
    super(message);

    this.name = 'ApiError';
    this.code = code;

    if (status !== undefined) {
      this.status = status;
    }
  }
}
