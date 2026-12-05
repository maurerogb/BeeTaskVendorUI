import { Directive, ElementRef, OnDestroy, AfterViewInit, inject, Renderer2 } from '@angular/core';

// Adds .animate-fade-in-up the first time the host element scrolls into view.
@Directive({
    selector: '[appScrollReveal]',
    standalone: true
})
export class ScrollRevealDirective implements AfterViewInit, OnDestroy {
    private readonly el = inject(ElementRef<HTMLElement>);
    private readonly renderer = inject(Renderer2);
    private observer?: IntersectionObserver;

    ngAfterViewInit(): void {
        const element = this.el.nativeElement;
        this.renderer.setStyle(element, 'opacity', '0');

        this.observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    this.renderer.removeStyle(element, 'opacity');
                    this.renderer.addClass(element, 'animate-fade-in-up');
                    this.observer?.unobserve(element);
                }
            }
        }, { threshold: 0.15 });

        this.observer.observe(element);
    }

    ngOnDestroy(): void {
        this.observer?.disconnect();
    }
}
