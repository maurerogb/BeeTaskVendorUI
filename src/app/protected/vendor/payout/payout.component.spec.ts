import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';

import { PayoutComponent } from './payout.component';

// PrimeNG sets size=0 on inputs during init which JSDOM rejects
Object.defineProperty(HTMLInputElement.prototype, 'size', {
  set(val: number) { if (val > 0) this.setAttribute('size', String(val)); },
  get() { return Number(this.getAttribute('size') ?? 20); },
  configurable: true
});

describe('PayoutComponent', () => {
  let component: PayoutComponent;
  let fixture: ComponentFixture<PayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([]), provideAnimations(), MessageService],
      imports: [PayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
