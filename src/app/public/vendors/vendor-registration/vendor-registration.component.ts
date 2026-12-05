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
import { emailValidator } from 'src/core/validators/email.validator';
import { nameValidator } from 'src/core/validators/name.validator';
import { notSameCharacterValidator } from 'src/core/validators/username.validator';
import { phoneNumberValidator, sanitizePhoneNumberInput } from 'src/core/validators/phone.validator';
import { passwordComplexityValidator } from 'src/core/validators/password.validator';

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
                if (res.isSuccess) {
                    this.messageService.add({
                        severity: 'info',
                        summary: 'OTP',
                        detail: 'Your OTP is ' + res.data.otpNo,
                        life: 6000
                    });
                    this.accountService.userDetails.set(data)
                    this.accountService.phoneNumber.set(data.phoneNumber)
                    this.route.navigate(['/vendor/onboarding/verify-phone-number'])
                } else {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'Error',
                        detail: res.message,
                        life: 6000
                    });
                }
            }


            ),
            error(err) {

                console.log(err.error.message);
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
        const digitsOnly = sanitizePhoneNumberInput(input.value);
        if (digitsOnly !== input.value) {
            this.newVendorForm.get('phoneNumber')?.setValue(digitsOnly);
        }
    }

    constructor(private readonly fb: FormBuilder, private readonly route: Router) {
        this.newVendorForm = this.fb.group({
            fullName: ['', [Validators.required, Validators.minLength(6), nameValidator()]],
            userName: ['', [Validators.required, Validators.minLength(6), notSameCharacterValidator()]],
            emailAddress: ['', [Validators.required, emailValidator()]],
            phoneNumber: ['', [Validators.required, phoneNumberValidator()]],
            password: ['', [Validators.required, Validators.minLength(8), passwordComplexityValidator()]]
        }
        );
        localStorage.removeItem('signup-details')
        localStorage.removeItem('user')
    }

}
