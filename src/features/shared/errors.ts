import type { FieldError } from '../../core/input';
import { strings } from '../../strings';

/** French message for a field validation error. */
export function fieldErrorText(error: FieldError | undefined): string | undefined {
  return error ? strings.errors[error] : undefined;
}
