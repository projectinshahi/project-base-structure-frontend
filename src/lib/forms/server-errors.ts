import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';
import { type ApiError, isUnavailableError, normalizeApiError } from '@/lib/api/errors';

/**
 * Puts the backend's VALIDATION_ERROR details on the matching form fields (the first one gets
 * focus). Returns false when no detail matched a field in the form.
 */
export function applyServerErrors<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, 'setError' | 'getValues'>,
  error: unknown,
): boolean {
  const { fieldErrors } = normalizeApiError(error);
  const fields = new Set(Object.keys(form.getValues()));
  let applied = false;
  for (const [field, message] of Object.entries(fieldErrors)) {
    if (!fields.has(field)) continue;
    form.setError(field as Path<T>, { type: 'server', message }, { shouldFocus: !applied });
    applied = true;
  }
  return applied;
}

/** A toast for a failed request, with the backend's message and request reference. */
export function toastApiError(error: unknown, title = 'That didn’t work'): ApiError {
  const apiError = normalizeApiError(error);
  toast.error(isUnavailableError(apiError) ? 'Can’t reach the server' : title, {
    description: apiError.requestId
      ? `${apiError.message} (ref. ${apiError.requestId})`
      : apiError.message,
  });
  return apiError;
}

/**
 * The standard catch for a form submit: field errors go next to the fields, anything else
 * becomes a toast.
 *
 * @example
 * try { await updateUser(values).unwrap(); } catch (error) { handleFormError(form, error); }
 */
export function handleFormError<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, 'setError' | 'getValues'>,
  error: unknown,
  title?: string,
): ApiError {
  const apiError = normalizeApiError(error);
  if (!applyServerErrors(form, apiError)) toastApiError(apiError, title);
  return apiError;
}
