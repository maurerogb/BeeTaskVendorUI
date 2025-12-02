import { Routes } from '@angular/router';
import { AppLayout } from '@/layout/components/app.layout';
import { LayoutComponent } from '@/protected/vendor/layout/layout.component';

export const appRoutes: Routes = [
    // {
    //     path: '',
    //     component: AppLayout,
    //     children: [
    //         { path: '', redirectTo: '/dashboards', pathMatch: 'full' },



    //     ]
    // },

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
    { path: '**', redirectTo: 'vendor/onboarding/login'}
];
