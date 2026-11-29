import { HttpErrorResponse } from '@angular/common/http';

export function extractErrorMessage(err: HttpErrorResponse): string {
  const body = err.error;

  if (Array.isArray(body) && body.length > 0) {
    return body
      .map((item: { errorMessage?: string }) => item.errorMessage)
      .filter(Boolean)
      .join(' ');
  }

  if (body?.title) {
    return body.title as string;
  }

  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  return 'Something went wrong. Please try again.';
}
