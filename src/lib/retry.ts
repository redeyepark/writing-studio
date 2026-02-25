import { RateLimitError } from './errors';

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;

      if (attempt === maxRetries) {
        break;
      }

      // 429 상태의 경우 retry-after 헤더 값을 사용
      if (
        error instanceof RateLimitError &&
        error.retryAfter > 0
      ) {
        await delay(error.retryAfter * 1000);
        continue;
      }

      // API 응답에서 retry-after 추출 시도
      if (
        error !== null &&
        typeof error === 'object' &&
        'status' in error &&
        (error as { status: number }).status === 429
      ) {
        const headers = 'headers' in error
          ? (error as { headers?: Record<string, string> }).headers
          : undefined;
        const retryAfterHeader = headers?.['retry-after'];

        if (retryAfterHeader) {
          const retryAfterSeconds = parseInt(retryAfterHeader, 10);
          if (!isNaN(retryAfterSeconds) && retryAfterSeconds > 0) {
            await delay(retryAfterSeconds * 1000);
            continue;
          }
        }
      }

      // 지수 백오프: 1초, 2초, 4초
      const backoffMs = Math.pow(2, attempt) * 1000;
      await delay(backoffMs);
    }
  }

  throw lastError;
}
