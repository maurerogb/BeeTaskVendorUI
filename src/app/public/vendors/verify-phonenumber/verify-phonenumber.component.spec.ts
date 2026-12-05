import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifyPhonenumberComponent } from './verify-phonenumber.component';

describe('VerifyPhonenumberComponent', () => {
  let component: VerifyPhonenumberComponent;
  let fixture: ComponentFixture<VerifyPhonenumberComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([])],
      imports: [VerifyPhonenumberComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerifyPhonenumberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
