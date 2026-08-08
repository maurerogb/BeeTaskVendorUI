import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { RippleModule } from 'primeng/ripple';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PasswordModule } from 'primeng/password';
import { Router, RouterModule } from '@angular/router';
import { AccountService } from 'src/core/services/account.service';
import { RegisterUser } from '@/types/user';
import { MessageService } from 'primeng/api';
import { SmallLogoComponent } from "@/components/logo-sm";
import { BowlComponent } from '@/components/svg-icon/bowl';
import { FlyingChips } from '@/components/svg-icon/flying-chips';
import { LegalFooterComponent } from '@/components/legal-footer/legal-footer.component';

@Component({
    selector: 'app-vendor-registration',
    imports: [InputTextModule, RouterModule, PasswordModule, ButtonModule, RippleModule, ReactiveFormsModule, SmallLogoComponent, BowlComponent, FlyingChips, LegalFooterComponent],
    templateUrl: './vendor-registration.component.html',
    styleUrl: './vendor-registration.component.scss'
})
export class VendorRegistrationComponent {

    accountService = inject(AccountService)
    messageService = inject(MessageService);

    isInvalid(field: string): boolean {
        const ctrl = this.newVendorForm.get(field);
        return !!(ctrl?.invalid && ctrl?.touched);
    }

    hasError(field: string, error: string): boolean {
        const ctrl = this.newVendorForm.get(field);
        return !!(ctrl?.hasError(error) && ctrl?.touched);
    }

    signUp() {
        console.log(this.newVendorForm.value);
        
        this.newVendorForm.markAllAsTouched();
        if (this.newVendorForm.invalid) return;

        let data: RegisterUser = this.newVendorForm.value;
        data.regSource = 2;
        this.accountService.register(data).subscribe({
            next: ((res: any) => {

                this.messageService.add({
                    severity: 'info',
                    summary: 'OTP',
                    detail: 'Your OTP is ' + res.data.otpNo,
                    life: 6000
                });
                this.accountService.userDetails.set(data)
                this.accountService.phoneNumber.set(data.phoneNumber)
                this.route.navigate(['/vendor/onboarding/verify-phone-number'])
            }),
            error(err) {
                console.log(err);
            },
        })

    }
    showPassword = false;

    togglePassword() {
        this.showPassword = !this.showPassword;
    }
    newVendorForm: FormGroup;
    hidePassword: any;

    onPhoneNumberInput(event: Event) {
        const input = event.target as HTMLInputElement;
        const digitsOnly = input.value.replace(/\D/g, '').slice(0, 10);
        if (digitsOnly !== input.value) {
            this.newVendorForm.get('phoneNumber')?.setValue(digitsOnly);
        }
    }

    constructor(private readonly fb: FormBuilder, private readonly route: Router) {
        this.newVendorForm = this.fb.group({
            fullName: ['', [Validators.required, Validators.minLength(6)]],
            userName: ['', [Validators.required, Validators.minLength(6)]],
            emailAddress: ['', [Validators.required, Validators.email]],
            phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{1,10}$/)]],
            password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/)]]
        }
        );
        localStorage.removeItem('signup-details')
        localStorage.removeItem('user')
    }

}
