import {AbstractControl, ValidationErrors} from '@angular/forms';

/**
 * Password rule: at least 12 characters, with a number and a symbol.
 * @param control - Password control.
 * @returns The error, or null when the password is strong enough.
 */
export const strongPassword = (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value as string) ?? '';
    return value.length >= 12 && /\d/.test(value) && /[^A-Za-z0-9]/.test(value) ? null : {weakPassword: true};
};