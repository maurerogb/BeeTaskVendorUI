import { Component, Input, signal } from '@angular/core';

type ModalType = 'terms' | 'privacy' | 'support' | null;

@Component({
    selector: 'app-legal-footer',
    templateUrl: './legal-footer.component.html'
})
export class LegalFooterComponent {
    @Input('agreement-text') agreementText = 'By continuing you agree to our';
    @Input() textClass = 'text-white';
    @Input() linkClass = 'text-white font-semibold hover:underline';

    activeModal = signal<ModalType>(null);
    openModal(type: ModalType) { this.activeModal.set(type); }
    closeModal() { this.activeModal.set(null); }
}
