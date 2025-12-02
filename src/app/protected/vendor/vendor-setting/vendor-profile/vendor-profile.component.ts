import { Component } from '@angular/core';
import { VendorUpload } from "@/layout/components/vendor.upload";
import { Checkbox } from "primeng/checkbox";

@Component({
  selector: 'app-vendor-profile',
  imports: [VendorUpload, Checkbox],
  templateUrl: './vendor-profile.component.html',
  styleUrl: './vendor-profile.component.scss'
})
export class VendorProfileComponent {

}
