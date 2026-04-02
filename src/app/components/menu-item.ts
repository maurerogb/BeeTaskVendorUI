import { Component, Input } from '@angular/core';

@Component({
    selector: 'menu-item',
    standalone: true,
    template: `
@if (!usedefault) {

    <span class="transition-all delay-100 ease-in-out cursor-pointer text-[#5B5858] font-bold  hover:font-bold hover:border-b hover:shadow-sm hover:text-[#992409] hover:shadow-[#992409] rounded-full pt-4 pb-4 pl-5 pr-5">{{lable}}</span>

}
@if (usedefault) {
    <span class="transition-all delay-100 ease-in-out text-[#1F0702] pt-4 pb-4 pl-5 pr-5 bg-[#EBD3CE] border-0  hover:bg-amber-700 hover:text-[#FCF8F8] font-bold  rounded-full  hover:rounded-full">{{lable}}</span>
}
`,
})



export class MenuItemComponent {
    @Input() lable = '';
    @Input() usedefault: boolean = false;
    constructor() { }


}
