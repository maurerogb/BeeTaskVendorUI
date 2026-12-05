import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorReportComponent } from './vendor-report.component';

describe('VendorReportComponent', () => {
  let component: VendorReportComponent;
  let fixture: ComponentFixture<VendorReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([])],
      imports: [VendorReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
