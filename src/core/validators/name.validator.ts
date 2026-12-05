import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Letters, spaces, apostrophes and hyphens only — rejects digits and other special characters.
const NAME_PATTERN = /^[a-zA-Z' -]+$/;

export function nameValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value: string = control.value;
        if (!value) return null;
        return NAME_PATTERN.test(value) ? null : { invalidName: true };
    };
}
