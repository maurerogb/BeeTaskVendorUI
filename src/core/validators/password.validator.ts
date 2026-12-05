import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Requires at least one lowercase, one uppercase, one digit, and one special character.
const PASSWORD_COMPLEXITY_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/;

export function passwordComplexityValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value;
        if (!value) return null;
        return PASSWORD_COMPLEXITY_PATTERN.test(value) ? null : { passwordComplexity: true };
    };
}
