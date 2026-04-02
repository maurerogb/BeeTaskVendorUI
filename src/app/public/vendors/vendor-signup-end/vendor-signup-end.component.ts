import { Component, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';
import { AccountService } from 'src/core/services/account.service';
import { ThreeBulgersComponent } from 'public/images/img/bulgers';

@Component({
    selector: 'app-vendor-signup-end',
    imports: [ButtonModule, ThreeBulgersComponent],
    templateUrl: './vendor-signup-end.component.html',
    styleUrl: './vendor-signup-end.component.scss'
})
export class VendorSignupEndComponent {
    accountService = inject(AccountService)
    constructor(private readonly router: Router) { }
    submitDone() {
        this.accountService.logout()
    }

}
