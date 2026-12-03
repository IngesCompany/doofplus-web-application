import {Component, computed, inject, input, signal} from '@angular/core';
import {HttpErrorResponse} from '@angular/common/http';
import {AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {MatCard} from '@angular/material/card';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatError, MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatIcon} from '@angular/material/icon';
import {BaseForm} from '../../../../shared/presentation/components/base-form/base-form';
import {WorkspaceEnvironment, workspaceEnvironments} from '../../../../shared/presentation/workspace-environments';
import {strongPassword} from '../../../../shared/presentation/validators/strong-password';
import {verificationCode} from '../../../../shared/presentation/validators/verification-code';
import {IamApi} from '../../../infrastructure/iam.api';
import {User} from '../../../domain/model/user.entity';
import {EnvironmentIcon} from '../../components/environment-icon/environment-icon';

const passwordsMatch = (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('password')?.value as string;
    const confirmPassword = group.get('confirmPassword')?.value as string;
    return password && confirmPassword && password !== confirmPassword ? {passwordMismatch: true} : null;
};

/**
 * Public screen to accept an invitation link and create the account of an invited member.
 */
@Component({
    selector: 'app-accept-invitation',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        RouterLink,
        TranslatePipe,
        MatCard,
        MatFormField,
        MatError,
        MatSuffix,
        MatInput,
        MatButton,
        MatIconButton,
        MatIcon,
        EnvironmentIcon
    ],
    templateUrl: './accept-invitation.html',
    styleUrl: './accept-invitation.css'
})
export class AcceptInvitation extends BaseForm {
    private readonly iamApi = inject(IamApi);
    private readonly router = inject(Router);
    private readonly translate = inject(TranslateService);

    readonly email = input<string>();
    readonly organizationId = input<string>();
    readonly role = input<string>();
    readonly name = input<string>();

    protected readonly normalizedEmail = computed(() => (this.email() ?? '').trim().toLowerCase());
    protected readonly normalizedRole = computed(() => (this.role() ?? '').trim().toLowerCase());
    protected readonly displayName = computed(() => (this.name() ?? '').trim());
    protected readonly parsedOrganizationId = computed(() => {
        const parsed = Number(this.organizationId());
        return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
    });

    protected readonly targetEnvironment = computed<WorkspaceEnvironment>(() => {
        switch (this.normalizedRole()) {
            case 'production-supervisor':
                return 'production';
            case 'administrator':
                return 'administration';
            default:
                return 'qa';
        }
    });

    protected readonly profile = computed(() => workspaceEnvironments[this.targetEnvironment()]);
    protected readonly hasValidParams = computed(() =>
        Boolean(this.normalizedEmail() && this.parsedOrganizationId() > 0 && this.normalizedRole()));

    protected readonly showPassword = signal(false);
    protected readonly showConfirmPassword = signal(false);
    protected readonly submitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);

    protected readonly form = new FormGroup({
        password: new FormControl('', {nonNullable: true, validators: [Validators.required, strongPassword]}),
        confirmPassword: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
        twoFactorCode: new FormControl('', {nonNullable: true, validators: [Validators.required, verificationCode]})
    }, {validators: passwordsMatch});

    protected submit(): void {
        if (!this.hasValidParams()) return;
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.submitting.set(true);
        this.errorMessage.set(null);

        const fullName = this.displayName() || this.normalizedEmail().split('@')[0];
        const initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2)
            .map(part => part[0].toUpperCase()).join('') || 'U';
        const {password, twoFactorCode} = this.form.getRawValue();

        const user = new User({
            id: 0,
            fullName,
            initials,
            email: this.normalizedEmail(),
            role: this.normalizedRole(),
            environment: this.targetEnvironment(),
            facility: '',
            status: 'active',
            organizationId: this.parsedOrganizationId(),
            organizationName: '',
            plant: '',
            privilege: 'none'
        });

        this.iamApi.createUser(user, password, twoFactorCode).subscribe({
            next: () => {
                this.submitting.set(false);
                this.router.navigate(['/sign-in', this.targetEnvironment()], {
                    queryParams: {created: this.normalizedEmail()}
                }).then();
            },
            error: (err: unknown) => {
                this.submitting.set(false);
                this.errorMessage.set(this.resolveErrorMessage(err));
            }
        });
    }

    protected isInvalid(controlName: 'password' | 'confirmPassword' | 'twoFactorCode'): boolean {
        return this.isInvalidControl(this.form, controlName);
    }

    protected hasPasswordMismatch(): boolean {
        const control = this.form.controls.confirmPassword;
        return this.form.hasError('passwordMismatch') && (control.touched || control.dirty);
    }

    private resolveErrorMessage(error: unknown): string {
        if (error instanceof HttpErrorResponse) {
            if (error.status === 409) return this.translate.instant('iam.accept-invitation.error-conflict');
            if (error.status === 403) return this.translate.instant('iam.accept-invitation.error-forbidden');
            const details = error.error?.details ?? error.error?.detail;
            if (typeof details === 'string' && details.trim()) return details;
        }
        return this.translate.instant('iam.accept-invitation.error-generic');
    }
}