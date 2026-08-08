import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';

import { RestaurantLocationComponent } from './restaurant-location.component';

describe('RestaurantLocationComponent', () => {
  let component: RestaurantLocationComponent;
  let fixture: ComponentFixture<RestaurantLocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideRouter([]), MessageService],
      imports: [RestaurantLocationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RestaurantLocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
