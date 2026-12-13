import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";

@Component({
    selector:'bt-filter',
    imports:[CommonModule,],
    template:`
<button type="button" class="inline-flex items-center gap-2 rounded-full border border-[#EBD3CE] bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm transition hover:border-[#992409] hover:text-[#992409] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#992409]/40 cursor-pointer"><i class="pi pi-filter text-[#992409]"></i> Filter</button>
`})
export class FilterCompnent {

}
