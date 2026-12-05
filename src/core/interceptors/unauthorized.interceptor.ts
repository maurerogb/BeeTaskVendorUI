import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AccountService } from '../services/account.service';

export const unauthorizedInterceptor: HttpInterceptorFn = (req, next) => {
    const accountService = inject(AccountService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                accountService.logout();
            }
            return throwError(() => error);
        })
    );
};
