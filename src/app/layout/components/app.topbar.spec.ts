import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AppTopbar } from './app.topbar';
import { LayoutService } from '@/layout/service/layout.service';
import { AccountService } from 'src/core/services/account.service';
import { SignalRService } from 'src/core/services/signalr.service';
import { VendorService } from 'src/core/services/vendor.service';
import { NotificationBellComponent } from './notification-bell';
import { LogoComponent } from '@/public/component/logo/logo.component';

describe('AppTopbar vendor banner', () => {
    let fixture: ComponentFixture<AppTopbar>;
    let vendorinfo = signal<any>(null);
    let account: { currentUser: any; logout: jasmine.Spy };
    let vendorService: { vendorinfo: any; getVendorInfo: jasmine.Spy; refreshVendorInfo: jasmine.Spy };

    function create(info: any) {
        vendorinfo.set(info);
        fixture = TestBed.createComponent(AppTopbar);
        fixture.detectChanges();
        return fixture.nativeElement as HTMLElement;
    }

    beforeEach(async () => {
        vendorinfo = signal<any>(null);
        account = {
            currentUser: signal({ data: { fullName: 'Ada Obi' } }),
            logout: jasmine.createSpy('logout')
        };
        vendorService = {
            vendorinfo,
            getVendorInfo: jasmine.createSpy('getVendorInfo'),
            refreshVendorInfo: jasmine.createSpy('refreshVendorInfo').and.returnValue(of({ data: [] }))
        };

        await TestBed.configureTestingModule({
            imports: [AppTopbar],
            providers: [
                provideRouter([]),
                { provide: AccountService, useValue: account },
                { provide: VendorService, useValue: vendorService },
                { provide: SignalRService, useValue: { unreadCount: signal(0) } },
                { provide: LayoutService, useValue: { onMenuToggle() {}, toggleConfigSidebar() {} } }
            ]
        })
            .overrideComponent(AppTopbar, {
                remove: { imports: [NotificationBellComponent, LogoComponent] },
                add: { schemas: [NO_ERRORS_SCHEMA] }
            })
            .compileComponents();
    });

    it('sends the top-left logo to the vendor dashboard, not the landing page', () => {
        const el = create({ businessName: 'Amala Sky', businessLogo: '' });
        const link = el.querySelector('a.layout-topbar-logo') as HTMLAnchorElement;
        expect(link.getAttribute('href')).toBe('/vendorside/overview');
    });

    it('shows the business name', () => {
        const el = create({ businessName: 'Amala Sky', businessLogo: 'https://img.test/logo.png' });
        expect(el.querySelector('[data-testid="business-name"]')?.textContent?.trim()).toBe('Amala Sky');
    });

    it('shows the business logo as the avatar image', () => {
        const el = create({ businessName: 'Amala Sky', businessLogo: 'https://img.test/logo.png' });
        const img = el.querySelector('img[data-testid="business-logo"]') as HTMLImageElement;
        expect(img).not.toBeNull();
        expect(img.getAttribute('src')).toBe('https://img.test/logo.png');
    });

    it('falls back to the default avatar when there is no logo', () => {
        const el = create({ businessName: 'Amala Sky', businessLogo: '' });
        expect(el.querySelector('img[data-testid="business-logo"]')).toBeNull();
        expect(el.querySelector('[data-testid="default-avatar"]')).not.toBeNull();
    });

    it('falls back to the default avatar when the logo fails to load', () => {
        const el = create({ businessName: 'Amala Sky', businessLogo: 'https://img.test/broken.png' });
        (el.querySelector('img[data-testid="business-logo"]') as HTMLImageElement).dispatchEvent(new Event('error'));
        fixture.detectChanges();
        expect(el.querySelector('img[data-testid="business-logo"]')).toBeNull();
        expect(el.querySelector('[data-testid="default-avatar"]')).not.toBeNull();
    });

    it('refreshes vendor info from the API when nothing is cached', () => {
        create(null);
        expect(vendorService.getVendorInfo).toHaveBeenCalled();
        expect(vendorService.refreshVendorInfo).toHaveBeenCalled();
    });

    it('does not call the API when vendor info is already cached', () => {
        create({ businessName: 'Amala Sky', businessLogo: '' });
        expect(vendorService.refreshVendorInfo).not.toHaveBeenCalled();
    });

    it('offers Profile and Logout in the dropdown', () => {
        create({ businessName: 'Amala Sky', businessLogo: '' });
        const items = fixture.componentInstance.menuItems.filter((i) => !i.separator);
        expect(items.map((i) => i.label)).toEqual(['Profile', 'Logout']);
        expect(items[0].routerLink).toBe('/vendorside/settings/vendor-profile');
    });

    it('logs out when Logout is chosen', () => {
        create({ businessName: 'Amala Sky', businessLogo: '' });
        const logout = fixture.componentInstance.menuItems.find((i) => i.label === 'Logout')!;
        logout.command!({} as any);
        expect(account.logout).toHaveBeenCalled();
    });
});
