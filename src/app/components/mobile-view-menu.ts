import { CommonModule } from '@angular/common';
import { Component, signal, HostListener, ElementRef, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-menu-mobile',
    imports: [CommonModule, RouterLink],
    template: `
        <div class="relative">
            <button #trigger (click)="toggle()" type="button" aria-label="Open menu">
                <svg width="69" height="43" viewBox="0 0 69 43" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="69" height="43" rx="21.5" fill="#992409"/>
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M40.3267 12.75C38.7126 12.75 37.4038 14.0592 37.4038 15.6738C37.4038 17.2884 38.7126 18.5976 40.3267 18.5976C41.9411 18.5976 43.2505 17.2882 43.2505 15.6738C43.2505 14.0594 41.9411 12.75 40.3267 12.75ZM35.9038 15.6738C35.9038 13.2312 37.8837 11.25 40.3267 11.25C42.7695 11.25 44.7505 13.231 44.7505 15.6738C44.7505 18.1166 42.7695 20.0976 40.3267 20.0976C37.8837 20.0976 35.9038 18.1164 35.9038 15.6738Z" fill="#FCF8F8"/>
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M29.6729 12.75C28.0595 12.75 26.75 14.0593 26.75 15.6738C26.75 17.2883 28.0595 18.5976 29.6729 18.5976C31.2881 18.5976 32.5967 17.2883 32.5967 15.6738C32.5967 14.0593 31.2881 12.75 29.6729 12.75ZM25.25 15.6738C25.25 13.2311 27.2309 11.25 29.6729 11.25C32.1167 11.25 34.0967 13.2311 34.0967 15.6738C34.0967 18.1165 32.1167 20.0976 29.6729 20.0976C27.2309 20.0976 25.25 18.1165 25.25 15.6738Z" fill="#FCF8F8"/>
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M40.3267 23.3381C38.7126 23.3381 37.4038 24.6473 37.4038 26.2619C37.4038 27.8763 38.7123 29.1848 40.3267 29.1848C41.9413 29.1848 43.2505 27.8761 43.2505 26.2619C43.2505 24.6475 41.9411 23.3381 40.3267 23.3381ZM35.9038 26.2619C35.9038 23.8194 37.8837 21.8381 40.3267 21.8381C42.7695 21.8381 44.7505 23.8191 44.7505 26.2619C44.7505 28.705 42.7693 30.6848 40.3267 30.6848C37.8839 30.6848 35.9038 28.7047 35.9038 26.2619Z" fill="#FCF8F8"/>
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M29.6729 23.3381C28.0595 23.3381 26.75 24.6474 26.75 26.2619C26.75 27.8762 28.0593 29.1848 29.6729 29.1848C31.2883 29.1848 32.5967 27.8762 32.5967 26.2619C32.5967 24.6474 31.2881 23.3381 29.6729 23.3381ZM25.25 26.2619C25.25 23.8192 27.2309 21.8381 29.6729 21.8381C32.1167 21.8381 34.0967 23.8192 34.0967 26.2619C34.0967 28.7049 32.1165 30.6848 29.6729 30.6848C27.2311 30.6848 25.25 28.7049 25.25 26.2619Z" fill="#FCF8F8"/>
                </svg>
            </button>

            @if (isOpen()) {
                <div routerLink="vendor/onboarding/login"
                    class="fixed left-0 w-screen bg-[rgb(255,243,241)] shadow-md z-50 flex flex-col py-2"
                    [style.top.px]="dropdownTop">
                    <a routerLink="/" fragment="home" (click)="close()" class="px-6 py-3 text-gray-800 hover:bg-[#EBD3CE] font-medium text-sm">Home</a>
                    <a routerLink="/" fragment="faq" (click)="close()" class="px-6 py-3 text-gray-800 hover:bg-[#EBD3CE] font-medium text-sm">FAQ's</a>
                    <a routerLink="/" fragment="contact" (click)="close()" class="px-6 py-3 text-gray-800 hover:bg-[#EBD3CE] font-medium text-sm">Contact</a>
                    <a routerLink="/company" (click)="close()" class="px-6 py-3 text-gray-800 hover:bg-[#EBD3CE] font-medium text-sm">Company</a>
                    <div class="border-t border-[#EBD3CE] mx-6 my-1"></div>
                    <a routerLink="/vendor/onboarding/login" (click)="close()" class="px-6 py-3 text-gray-800 hover:bg-[#EBD3CE] font-medium text-sm">Login</a>
                    <a routerLink="/vendor/onboarding/registration" (click)="close()" class="mx-6 my-2 py-3 text-white bg-[#992409] hover:bg-[#7a1c07] font-medium text-sm text-center rounded-full">Get Started</a>
                </div>
            }
        </div>
    `,
})
export class MobileViewMenuComponent {
    isOpen = signal(false);
    dropdownTop = 0;

    @ViewChild('trigger') trigger!: ElementRef;

    constructor(private elRef: ElementRef) {}

    toggle() {
        if (!this.isOpen()) {
            const rect = (this.trigger.nativeElement as HTMLElement).getBoundingClientRect();
            this.dropdownTop = rect.bottom;
        }
        this.isOpen.update(v => !v);
    }

    close() {
        this.isOpen.set(false);
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        if (!this.elRef.nativeElement.contains(event.target)) {
            this.isOpen.set(false);
        }
    }
}
