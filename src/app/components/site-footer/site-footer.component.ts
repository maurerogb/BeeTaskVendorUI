import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterLogoComponent } from '@/components/svg-icon/footer-logo';

export type SiteFooterModalType = 'terms' | 'privacy' | 'support' | null;

@Component({
    selector: 'app-site-footer',
    imports: [RouterLink, FooterLogoComponent],
    templateUrl: './site-footer.component.html'
})
export class SiteFooterComponent {
    currentYear = new Date().getFullYear();
    activeModal = signal<SiteFooterModalType>(null);

    openModal(type: SiteFooterModalType) {
        this.activeModal.set(type);
    }

    closeModal() {
        this.activeModal.set(null);
    }
}
