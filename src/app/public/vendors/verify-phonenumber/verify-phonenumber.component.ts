import { ResendOtp, ValideOtp } from './../../../types/user';
import { Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { LogoComponent } from "@/public/component/logo/logo.component";
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MessageModule } from "primeng/message";
import { ButtonModule } from 'primeng/button';
import { InputOtpModule } from 'primeng/inputotp';
import { Router } from '@angular/router';
import { AccountService } from 'src/core/services/account.service';
import { MaskPipe } from "../../../../pipes/mask.pipe";
import { BowlComponent } from '@/components/svg-icon/bowl';
import { FlyingChips } from '@/components/svg-icon/flying-chips';
import { LegalFooterComponent } from '@/components/legal-footer/legal-footer.component';

@Component({
    selector: 'app-verify-phonenumber',
    imports: [LogoComponent, InputOtpModule, ReactiveFormsModule, MessageModule, ButtonModule, MaskPipe, BowlComponent, FlyingChips, LegalFooterComponent],
    templateUrl: './verify-phonenumber.component.html',
    styleUrl: './verify-phonenumber.component.scss'
})
export class VerifyPhonenumberComponent implements OnInit, OnDestroy {
    protected accountService = inject(AccountService);
    protected phone = signal('');
    otpForm: FormGroup;
    formSubmitted: boolean = false;

    countdown = signal(120);
    countdownActive = computed(() => this.countdown() > 0);

    get countdownDisplay(): string {
        const secs = this.countdown();
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `(${m}:${s.toString().padStart(2, '0')}sec)`;
    }

    private timer: any;

    private startCountdown() {
        this.countdown.set(120);
        clearInterval(this.timer);
        this.timer = setInterval(() => {
            if (this.countdown() > 0) {
                this.countdown.update(v => v - 1);
            } else {
                clearInterval(this.timer);
            }
        }, 1000);
    }

    resendOtp() {
        const user = this.accountService.userDetails();
        const resend: ResendOtp = {
            userName: user!.userName,
            phoneNumber: user!.phoneNumber
        };
        this.accountService.resendOtp(resend).subscribe({
            next: (res => {
                console.log(res);
                this.phone.set(user!.phoneNumber);
                this.startCountdown();
            })
        });
    }

    countine() {
        this.formSubmitted = true;
        this.otpForm.markAllAsTouched();
        if (this.otpForm.invalid) return;

        const user = this.accountService.userDetails();
        const otp: ValideOtp = {
            UserName: user!.userName,
            otp: this.otpForm.value.value
        };
        this.accountService.validateOtp(otp).subscribe({
            next: (res => {
                console.log(res);
                this.route.navigate(['/vendor/onboarding/vendor-details']);
            })
        });
    }

    constructor(private readonly fb: FormBuilder, private readonly route: Router) {
        this.otpForm = this.fb.group({
            value: ['', [Validators.required, Validators.minLength(4)]]
        });
    }

    ngOnInit(): void {
        this.phone.set(this.accountService.phoneNumber());
        this.startCountdown();
    }

    ngOnDestroy(): void {
        clearInterval(this.timer);
    }

    isInvalid(controlName: string) {
        const control = this.otpForm.get(controlName);
        return control?.invalid && (control.touched || this.formSubmitted);
    }
}
