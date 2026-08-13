import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const PHONE_PATTERN = /^\d{1,10}$/;

export function phoneNumberValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value;
        if (!value) return null;
        return PHONE_PATTERN.test(value) ? null : { phoneNumber: true };
    };
}

// Strips non-digits and caps length for (input) handlers on phone number fields.
export function sanitizePhoneNumberInput(value: string): string {
    return value.replace(/\D/g, '').slice(0, 10);
}
