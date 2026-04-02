import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { SmallLogoComponent } from '@/components/logo-sm';
import { BowlComponent } from '@/components/svg-icon/bowl';
import { FlyingChips } from '@/components/svg-icon/flying-chips';
import { LegalFooterComponent } from '@/components/legal-footer/legal-footer.component';

@Component({
    selector: 'app-forgot-password',
    imports: [ButtonModule, ReactiveFormsModule, InputTextModule, RouterModule, SmallLogoComponent, BowlComponent, FlyingChips, LegalFooterComponent],
    templateUrl: './forgot-password.component.html',
    styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
    signinForm: FormGroup;

    constructor(private readonly fb: FormBuilder) {
        this.signinForm = this.fb.group({
            userName: ['', [Validators.required, Validators.email]],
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
        if (this.signinForm.invalid) return;

        // TODO: call API to send reset link
    }
}
