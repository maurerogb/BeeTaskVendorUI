import { computed, Injectable, signal } from '@angular/core';
import { BaseService } from './base.service';
import { UserLogin } from '@/types/user';
import { tap } from 'rxjs';
import { Router } from '@angular/router';


@Injectable({
    providedIn: 'root'
})
export class AccountService {
    public currentUser = signal<UserLogin | null>(null);
    public phoneNumber = signal<string>('')
    public userDetails = signal<any>({})
    constructor(private readonly http: BaseService, private readonly router: Router) { }

    private token = signal<string | null>(
        localStorage.getItem('token')
    );
    register(data: any) {
        return this.http.post('Account/Registrationweb', data);
    }

    vendorChangePassword(data: any) {
        return this.http.put('Account/vendor-change-password', data);
    }

    updateProfile(data: any) {
        return this.http.put('Account/update-profile', data);
    }

    forgotPassword(username: string) {
        return this.http.put(`Account/forgot-password/${username}`, null);
    }

    resetPassword(data: any) {
        return this.http.put(`Account/validate-reset-password-token`, data);
    }


    validateOtp(data: any) {
        return this.http.post('Account/validate-otp-web', data)
            .pipe(
                tap(res => {
                    console.log(res);
                    localStorage.setItem('signup-details', JSON.stringify(res))
                }));
    }
    resendOtp(data: any) {
        return this.http.post('Account/ResendOtpWeb', data);
    }

    login(data: any) {
        return this.http.post<UserLogin>('Account/Login', data).pipe(
            tap(user => this.setUser(user))
        );
    }

    getcurrentUser() {
        console.log(this.currentUser());

        if (!this.currentUser() || null) {
            let sd = localStorage.getItem('signup-details');
            if (sd !== null) {
                const user_signup = JSON.parse(sd) ?? ''
                return this.currentUser.set(user_signup);
            }
            let userDetails = localStorage.getItem('user');
            if (userDetails !== null) {
                const user = JSON.parse(userDetails ?? '');
                this.currentUser.set(user);
            }

        }
    }

    isAuthenticated = computed(() => {
        const t = this.token();
        return !!t && !this.isTokenExpired(t);
    });

    getToken() {
        return this.token();
    }
    setUser(user: UserLogin) {
        this.currentUser.set(user);
        localStorage.setItem('user', JSON.stringify(user));
        this.token.set(user.token);
    }
    isTokenExpired(token: string): boolean {
        const { exp } = this.decodeJwt(token);
        return Date.now() >= exp * 1000;
    }

    decodeJwt(token: string): any {
        const payload = token.split('.')[1];
        return JSON.parse(atob(payload));
    }

    logout() {
        localStorage.removeItem('user')
        localStorage.removeItem('signup-details')
        localStorage.removeItem('vendor-details')
        this.currentUser.set(null)
        this.router.navigate(['/vendor/onboarding/login'])
    }
}
