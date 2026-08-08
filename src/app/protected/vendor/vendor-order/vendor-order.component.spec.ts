import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';

import { VendorOrderComponent } from './vendor-order.component';

describe('VendorOrderComponent', () => {
  let component: VendorOrderComponent;
  let fixture: ComponentFixture<VendorOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([]), MessageService],
      imports: [VendorOrderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
