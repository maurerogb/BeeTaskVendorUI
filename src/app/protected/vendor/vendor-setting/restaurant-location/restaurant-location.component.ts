import { Component } from '@angular/core';
import { DropdownModule } from "primeng/dropdown";
import { ToggleSwitch } from "primeng/toggleswitch";

@Component({
  selector: 'app-restaurant-location',
  imports: [DropdownModule, ToggleSwitch],
  templateUrl: './restaurant-location.component.html',
  styleUrl: './restaurant-location.component.scss'
})
export class RestaurantLocationComponent {

}
