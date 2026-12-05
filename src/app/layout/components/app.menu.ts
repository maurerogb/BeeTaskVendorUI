import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: 'app-menu, [app-menu]',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: ` <ul class="layout-menu" #menuContainer>
        <ng-container *ngFor="let item of model; let i = index">
            <li app-menuitem *ngIf="!item.separator" [item]="item" [index]="i" [root]="true"></li>
            <li *ngIf="item.separator" class="menu-separator"></li>
        </ng-container>
    </ul>`
})
export class AppMenu {
    el: ElementRef = inject(ElementRef);

    @ViewChild('menuContainer') menuContainer!: ElementRef;

    model: MenuItem[] = [
        {
            items: [
                {
                    label: ' Dashboard',
                    icon: 'pi ci-fw ci-foursquare',
                    routerLink: ['/vendorside/overview']
                },
                {
                    label: 'Orders',
                    icon: 'pi pi-fw pi-home',
                    routerLink: ['/vendorside/orders']
                },
                {
                    label: 'Menu Management',
                    icon: 'pi pi-fw pi-bolt',
                    routerLink: ['/vendorside/menu-management']
                },
                {
                    label: 'Ratings',
                    icon: 'pi pi-fw pi-star',
                    routerLink: ['/vendorside/ratings']
                },
                {
                    label: 'Report',
                    icon: 'pi pi-fw pi-bolt',
                    routerLink: ['/vendorside/report']
                },
                {
                    label: 'Payout',
                    icon: 'pi pi-fw pi-wallet',
                    routerLink: ['/vendorside/payout']
                },
                {
                    label: 'Order & Deal Settings',
                    icon: 'pi pi-fw pi-tag',
                    routerLink: ['/vendorside/order-deal']
                }
            ]
        },

        {
            label: 'Others',
            icon: 'pi pi-home',
            items: [
                {
                    label: 'Settings',
                    icon: 'pi pi-fw pi-chart-pie',
                    routerLink: ['/vendorside/settings']
                },
                {
                    label: 'Logout',
                    icon: 'pi pi-fw pi-home',
                    routerLink: ['/vendor/onboarding/login']
                }
            ]
        }

    ];
}
