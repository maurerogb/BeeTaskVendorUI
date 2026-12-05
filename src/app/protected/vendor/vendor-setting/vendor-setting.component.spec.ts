import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorSettingComponent } from './vendor-setting.component';

describe('VendorSettingComponent', () => {
  let component: VendorSettingComponent;
  let fixture: ComponentFixture<VendorSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([])],
      imports: [VendorSettingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
