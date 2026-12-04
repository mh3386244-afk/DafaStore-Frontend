import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CartService } from '../Carrt';

@Component({
  standalone: true,
  imports: [FormsModule],
  selector: 'app-order',
  styleUrl: './order.css',
  templateUrl: './order.html',
})
export class Order {

  constructor(public cart: CartService) {}

  Model = {
    customer_name: "",
    customer_phone: "",
    shipping_street: "",
    shipping_city: "",
    shipping_country: ""
  };

  submitted = false;

  Onsubmit(x: any) {

    if (x.valid && this.cart.items().length > 0) {

      this.submitted = true;

      const orderData = {
        customer_name: this.Model.customer_name.trim(),
        customer_phone: this.Model.customer_phone.trim(),
        shipping_street: this.Model.shipping_street.trim(),
        shipping_city: this.Model.shipping_city.trim(),
        shipping_country: this.Model.shipping_country.trim()
      };

      console.log("Order data:", orderData);

    }

  }

}