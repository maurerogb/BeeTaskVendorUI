import { Component, signal } from '@angular/core';
import { AppStoreComponent } from "../../components/svg-icon/appstore-black";
import { PlaystoreBlackComponent } from "@/components/svg-icon/playstore-black";
import { Bike } from "@/components/svg-icon/bike";
import { FlyingChips } from "@/components/svg-icon/flying-chips";
import { PhoneComponent } from '@/components/svg-icon/phone';
import { BullsEyeComponent } from '@/components/svg-icon/bullseye';
import { RouterLink } from "@angular/router";
import { BowlComponent } from '@/components/svg-icon/bowl';
import { FooterLogoComponent } from '@/components/svg-icon/footer-logo';
import { DividerModule } from 'primeng/divider';
import { HalfPhoneComponent } from '@/components/svg-icon/half-phone';
import { TwoBGComponent } from '@/components/svg-icon/landing';
import { MobileViewMenuComponent } from "@/components/mobile-view-menu";
import { FlyingChipsSmall } from "@/components/svg-icon/flying-chips-sm";
import { MenuItemComponent } from "@/components/menu-item";
import { SmallLogoComponent } from "@/components/logo-sm";
import { JourneySmallComponent } from "@/components/svg-icon/journey-small";
import { PhoneMobileViewCosmponent } from "@/components/svg-icon/phone-mobile-view";

export type ModalType = 'terms' | 'privacy' | 'support' | null;

@Component({
    selector: 'app-landing-page',
    imports: [DividerModule, HalfPhoneComponent, BowlComponent, FooterLogoComponent,
    RouterLink, PhoneComponent, BullsEyeComponent, AppStoreComponent, PlaystoreBlackComponent,
    Bike, FlyingChips, TwoBGComponent, MobileViewMenuComponent, FlyingChipsSmall, MenuItemComponent, SmallLogoComponent, JourneySmallComponent, PhoneMobileViewCosmponent],
    templateUrl: './landing-page.component.html',
    styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent {
    activeModal = signal<ModalType>(null);

    openModal(type: ModalType) {
        this.activeModal.set(type);
    }

    closeModal() {
        this.activeModal.set(null);
    }
}
