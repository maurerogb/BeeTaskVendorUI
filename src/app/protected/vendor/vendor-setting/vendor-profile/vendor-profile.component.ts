import { Component } from '@angular/core';
import { VendorUpload } from "@/layout/components/vendor.upload";

@Component({
  selector: 'app-vendor-profile',
  imports: [VendorUpload],
  templateUrl: './vendor-profile.component.html',
  styleUrl: './vendor-profile.component.scss'
})
export class VendorProfileComponent {

}
