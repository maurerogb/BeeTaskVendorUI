import { MessageService } from 'primeng/api';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { SmallLogoComponent } from '@/components/logo-sm';
import { BowlComponent } from '@/components/svg-icon/bowl';
import { FlyingChips } from '@/components/svg-icon/flying-chips';
import { LegalFooterComponent } from '@/components/legal-footer/legal-footer.component';
import { AccountService } from 'src/core/services/account.service';
import { notSameCharacterValidator } from 'src/core/validators/username.validator';
import { passwordComplexityValidator } from 'src/core/validators/password.validator';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
    const password = control.get('newPassword')?.value;
    const confirm = control.get('confirmPassword')?.value;
    if (password && confirm && password !== confirm) {
        return { passwordsMismatch: true };
    }
    return null;
}

@Component({
    selector: 'app-change-password',
    imports: [ButtonModule, ReactiveFormsModule, InputTextModule, RouterModule,
        SmallLogoComponent, BowlComponent, FlyingChips, LegalFooterComponent],

    templateUrl: './change-password.component.html',
    styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent implements OnInit {
    form: FormGroup;
    showCurrent = false;
    showNew = false;
    showConfirm = false;
    token: string | null = null;

    accountService = inject(AccountService);
    messageService = inject(MessageService);
    
    router = inject(Router);

    constructor(private readonly fb: FormBuilder, private readonly route: ActivatedRoute) {
        this.form = this.fb.group({
            userName: ['', [Validators.required, Validators.minLength(6), notSameCharacterValidator()]],
            newPassword: ['', [Validators.required, Validators.minLength(8), passwordComplexityValidator()]],
            confirmPassword: ['', [Validators.required]],
        }, { validators: passwordsMatch });
    }

    ngOnInit() {
        this.token = this.route.snapshot.queryParamMap.get('token');
        console.log(this.token);

    }

    isInvalid(field: string): boolean {
        const ctrl = this.form.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    hasError(field: string, error: string): boolean {
        const ctrl = this.form.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    get mismatch(): boolean {
        return !!(this.form.hasError('passwordsMismatch') && this.form.get('confirmPassword')?.touched);
    }

    onSubmit() {
        this.form.markAllAsTouched();
        if (this.form.invalid) return;

        console.log(this.form.value);
        console.log(this.token);

        const data =
            { ...this.form.value, token: this.token };

        // TODO: call API to change password
        this.accountService.resetPassword(data).subscribe({
            next: (res: any) => {
                this.messageService.add({
                    severity: res.isSuccess ? 'success' : 'error',
                    summary: res.isSuccess ? 'Success' : 'Error',
                    detail: res.message,
                    life: 3000
                });
                if (res.isSuccess) {
                    setTimeout(() => this.router.navigate(['/vendor/onboarding/login']), 3000);
                }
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
