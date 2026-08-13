import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Rejects usernames made of a single repeated character, e.g. "aaaaaa" or "111111".
export function notSameCharacterValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const value: string = control.value;
        if (!value) return null;
        const isRepeated = value.length > 1 && new Set(value).size === 1;
        return isRepeated ? { sameCharacter: true } : null;
    };
}
