import { Component } from '@angular/core';
import { AppStoreComponent } from "../../components/svg-icon/appstore-black";
import { PlaystoreBlackComponent } from "@/components/svg-icon/playstore-black";
import { Bike } from "@/components/svg-icon/bike";
import { FlyingChips } from "@/components/svg-icon/flying-chips";
import { PhoneComponent } from '@/components/svg-icon/phone';
import { BullsEyeComponent } from '@/components/svg-icon/bullseye';
import { RouterLink } from "@angular/router";
import { BowlComponent } from '@/components/svg-icon/bowl';
import { DividerModule } from 'primeng/divider';
import { HalfPhoneComponent } from '@/components/svg-icon/half-phone';
import { TwoBGComponent } from '@/components/svg-icon/landing';
import { MobileViewMenuComponent } from "@/components/mobile-view-menu";
import { FlyingChipsSmall } from "@/components/svg-icon/flying-chips-sm";
import { MenuItemComponent } from "@/components/menu-item";
import { SmallLogoComponent } from "@/components/logo-sm";
import { JourneySmallComponent } from "@/components/svg-icon/journey-small";
import { PhoneMobileViewCosmponent } from "@/components/svg-icon/phone-mobile-view";
import { SiteFooterComponent } from "@/components/site-footer/site-footer.component";
import { ScrollRevealDirective } from "@/directives/scroll-reveal.directive";
import { BackToTopComponent } from "@/components/back-to-top/back-to-top.component";

@Component({
    selector: 'app-landing-page',
    imports: [DividerModule, HalfPhoneComponent, BowlComponent,
    RouterLink, PhoneComponent, BullsEyeComponent, AppStoreComponent, PlaystoreBlackComponent,
    Bike, FlyingChips, TwoBGComponent, MobileViewMenuComponent, FlyingChipsSmall, MenuItemComponent, SmallLogoComponent, JourneySmallComponent, PhoneMobileViewCosmponent, SiteFooterComponent, ScrollRevealDirective, BackToTopComponent],
    templateUrl: './landing-page.component.html',
    styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent {
}
