import { MessageService } from 'primeng/api';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { SmallLogoComponent } from '@/components/logo-sm';
import { BowlComponent } from '@/components/svg-icon/bowl';
import { FlyingChips } from '@/components/svg-icon/flying-chips';
import { LegalFooterComponent } from '@/components/legal-footer/legal-footer.component';
import { AccountService } from 'src/core/services/account.service';
import { emailValidator } from 'src/core/validators/email.validator';

@Component({
    selector: 'app-forgot-password',
    imports: [ButtonModule, ReactiveFormsModule, InputTextModule, RouterModule, SmallLogoComponent, BowlComponent, FlyingChips, LegalFooterComponent],

    templateUrl: './forgot-password.component.html',
    styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
    signinForm: FormGroup;
    accountService = inject(AccountService);
    messageService = inject(MessageService);

    constructor(private readonly fb: FormBuilder) {
        this.signinForm = this.fb.group({
            userName: ['', [Validators.required, emailValidator()]],
        });
    }

    isInvalid(field: string): boolean {
        const ctrl = this.signinForm.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    hasError(field: string, error: string): boolean {
        const ctrl = this.signinForm.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    onSubmit() {
        this.signinForm.markAllAsTouched();
        console.log(this.signinForm.value);

        if (this.signinForm.invalid) return;

        const { userName } = this.signinForm.value;
        this.accountService.forgotPassword(userName).subscribe({
            next: (res: any) => {
                this.messageService.add({
                    severity: res.isSuccess ? 'success' : 'error',
                    summary: res.isSuccess ? 'Success' : 'Error',
                    detail: res.message,
                    life: 6000
                });
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: err?.error?.message ?? 'Something went wrong. Please try again.',
                    life: 6000
                });
            }
        });
    }
}
