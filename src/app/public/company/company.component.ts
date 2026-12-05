import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SmallLogoComponent } from '@/components/logo-sm';
import { MenuItemComponent } from '@/components/menu-item';
import { MobileViewMenuComponent } from '@/components/mobile-view-menu';
import { BullsEyeComponent } from '@/components/svg-icon/bullseye';
import { BowlComponent } from '@/components/svg-icon/bowl';
import { SiteFooterComponent } from '@/components/site-footer/site-footer.component';
import { BackToTopComponent } from '@/components/back-to-top/back-to-top.component';

@Component({
    selector: 'app-company',
    imports: [RouterLink, SmallLogoComponent, MenuItemComponent, MobileViewMenuComponent,
        BullsEyeComponent, BowlComponent, SiteFooterComponent, BackToTopComponent],
    templateUrl: './company.component.html',
    styleUrl: './company.component.scss'
})
export class CompanyComponent {
}
