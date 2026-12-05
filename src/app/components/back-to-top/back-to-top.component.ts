import { Component, HostListener, signal } from '@angular/core';

@Component({
    selector: 'app-back-to-top',
    template: `
        <button type="button" (click)="scrollToTop()" aria-label="Back to top"
            class="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-[#992409] text-white shadow-lg
                   flex items-center justify-center transition-all duration-300 hover:bg-[#7a1c07]
                   hover:-translate-y-1"
            [class.opacity-0]="!visible()"
            [class.pointer-events-none]="!visible()"
            [class.opacity-100]="visible()">
            <i class="pi pi-arrow-up"></i>
        </button>
    `,
})
export class BackToTopComponent {
    visible = signal(false);

    @HostListener('window:scroll')
    onWindowScroll() {
        this.visible.set(window.scrollY > 400);
    }

    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}
