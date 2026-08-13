import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Requires local@domain.tld — Angular's built-in Validators.email accepts
// domain-only addresses like "5@4" since it doesn't require a dot/TLD.
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

export function emailValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value;
        if (!value) return null;
        return EMAIL_PATTERN.test(value) ? null : { email: true };
    };
}
