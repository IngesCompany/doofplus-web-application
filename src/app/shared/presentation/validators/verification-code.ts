import {Validators} from '@angular/forms';

/**
 * Personal verification code (two-factor) of an account: exactly six digits.
 */
export const verificationCode = Validators.pattern(/^\d{6}$/);
