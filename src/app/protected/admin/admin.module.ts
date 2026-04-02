import { LayoutComponent } from "../vendor/layout/layout.component";

export default [
    {path:'',component: LayoutComponent,
        children:[
            { path: '', redirectTo: 'overview', pathMatch: 'full' },
        ]
    }   
]
