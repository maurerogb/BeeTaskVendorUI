import { Component } from '@angular/core';
import { DateFilterComponent } from "@/components/date-filter/date-filter.component";

@Component({
  selector: 'app-vendor-report',
  imports: [DateFilterComponent],
  templateUrl: './vendor-report.component.html',
  styleUrl: './vendor-report.component.scss'
})
export class VendorReportComponent {
dateRange : any;
}
