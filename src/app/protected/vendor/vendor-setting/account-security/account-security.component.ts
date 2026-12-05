import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { AccountService } from 'src/core/services/account.service';
import { MessageService } from 'primeng/api';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword = control.get('newPassword')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return newPassword && confirmPassword && newPassword !== confirmPassword
        ? { passwordMismatch: true }
        : null;
}

@Component({
    selector: 'app-account-security',
    imports: [ ReactiveFormsModule],
    templateUrl: './account-security.component.html',
    styleUrl: './account-security.component.scss'
})
export class AccountSecurityComponent {
    private readonly fb = inject(FormBuilder);
    private readonly accountService = inject(AccountService);
    private readonly messageService = inject(MessageService);

    showOld = signal(false);
    showNew = signal(false);
    showConfirm = signal(false);
    submitting = signal(false);

    passwordForm: FormGroup = this.fb.group({
        userName: ['', [Validators.required]],
        currentPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/)]],
        confirmPassword: ['', [Validators.required]]
    }, { validators: passwordMatchValidator });

    isInvalid(field: string): boolean {
        const ctrl = this.passwordForm.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    hasError(field: string, error: string): boolean {
        const ctrl = this.passwordForm.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    hasFormError(error: string): boolean {
        return !!(this.passwordForm.hasError(error) && this.passwordForm.get('confirmPassword')?.touched);
    }

    onSubmit() {
        this.passwordForm.markAllAsTouched();
        if (this.passwordForm.invalid) return;

        const form = this.passwordForm.value;
        const data = {
            UserName: form.userName,
            OldPassword: form.currentPassword,
            NewPassword: form.newPassword
        };

        this.submitting.set(true);
        this.accountService.vendorChangePassword(data).subscribe({
            next: () => {
                this.submitting.set(false);
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Password changed successfully.', life: 4000 });
                this.passwordForm.reset();
            },
            error: (err) => {
                this.submitting.set(false);
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: err?.error?.message ?? 'Failed to change password.',
                    life: 4000
                });
            }
        });
    }

    onCancel() {
        this.passwordForm.reset();
    }
}
