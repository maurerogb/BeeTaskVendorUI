import { Routes } from '@angular/router';
import { AppLayout } from '@/layout/components/app.layout';
import { LayoutComponent } from '@/protected/vendor/layout/layout.component';
import { LandingPageComponent } from '@/public/landing-page/landing-page.component';
import { CompanyComponent } from '@/public/company/company.component';

export const appRoutes: Routes = [
    {
        path: '',
        component: LandingPageComponent,

    },
    {
        path: 'company',
        component: CompanyComponent,
    },
    {
        path: 'admin',
        loadChildren: () => import('@/protected/protected.routes')
    },
    {
        path: 'vendorside',
        loadChildren: () => import('@/protected/protected.routes')
    },

    {
        path: 'vendor',
        children: [
            { path: '', redirectTo: '/onboarding', pathMatch: 'full' },
            {
                path: 'onboarding',
                data: { breadcrumb: 'Vendor' },
                loadChildren: () => import('@/public/public.routes')
            },
        ]
    },
    { path: '**', redirectTo: 'vendor/onboarding/login' }
];
