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

    constructor(private readonly fb: FormBuilder, private readonly router: Router) {
        this.signinForm = this.fb.group({
            userName: ['', [Validators.required]],
            password: ['', [Validators.required, Validators.minLength(6)]]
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
            next: resp => {
                if (resp.isSuccess) {
                    this.router.navigate(['/vendorside/overview']);
                }
            }
        });
    }
}
