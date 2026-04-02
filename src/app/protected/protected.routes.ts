import { Routes } from '@angular/router';
import { authGuard } from 'src/core/guards/auth.guard';
//import { LayoutComponent } from './vendor/layout/layout.component';

export default [

    {
        path: '',
        children:[
            { path: '', canActivate: [authGuard], loadChildren:()=>import('./vendor/vendor.route')},
            ]
    },

    //  loadComponent: () => import('./vendors/onboard/onboard.component').then((c) => c.OnboardComponent) },
] as Routes;
