import { MessageService } from 'primeng/api';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AccountService } from 'src/core/services/account.service';
import { SmallLogoComponent } from '@/components/logo-sm';
import { BowlComponent } from '@/components/svg-icon/bowl';
import { FlyingChips } from '@/components/svg-icon/flying-chips';
import { LegalFooterComponent } from '@/components/legal-footer/legal-footer.component';
import { notSameCharacterValidator } from 'src/core/validators/username.validator';

@Component({
    selector: 'app-vendor-login',
    imports: [ButtonModule, ReactiveFormsModule, InputTextModule, RouterModule, SmallLogoComponent, BowlComponent, FlyingChips, LegalFooterComponent],

    templateUrl: './vendor-login.component.html',
    styleUrl: './vendor-login.component.scss'
})
export class VendorLoginComponent {

    signinForm: FormGroup;
    showPassword = false;
    private readonly accountService = inject(AccountService);
    messageService = inject(MessageService);

    constructor(private readonly fb: FormBuilder, private readonly router: Router) {
        this.signinForm = this.fb.group({
            userName: ['', [Validators.required, Validators.minLength(6), notSameCharacterValidator()]],
            password: ['', [Validators.required]]
        });
        this.accountService.logout();
    }

    togglePassword() {
        this.showPassword = !this.showPassword;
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
        if (this.signinForm.invalid) return;

        const form = this.signinForm.value;
        this.accountService.login({ username: form.userName, password: form.password }).subscribe({
            next: (resp: any) => {
                if (resp.isSuccess) {
                    this.router.navigate(['/vendorside/overview']);
                } else {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Login Failed',
                        detail: resp.message,
                        life: 4000
                    });
                }
            },
            error: (err) => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Login Failed',
                    detail: err?.error?.message ?? 'Something went wrong. Please try again.',
                    life: 4000
                });
            }
        });
    }
}
