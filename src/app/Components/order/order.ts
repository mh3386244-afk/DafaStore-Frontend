import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../Carrt';

interface OrderItem {
  id: number;
  product: number;
  product_name: string;
  quantity: number;
  size: string;
  color: string;
  unit_price: string;
  subtotal: string;
}

interface OrderData {
  id: number;
  user: number;
  items: OrderItem[];
  shipping_street: string;
  shipping_city: string;
  shipping_country: string;
  order_date: string;
  tracking_number: string;
  total_amount: string;
  customer_name: string;
  customer_phone: string;
}

interface OrderResponse {
  message?: string;
  order?: OrderData;
  id?: number;
  items?: OrderItem[];
  shipping_street?: string;
  shipping_city?: string;
  shipping_country?: string;
  order_date?: string;
  tracking_number?: string;
  total_amount?: string;
  customer_name?: string;
  customer_phone?: string;
  user?: number;
}

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  selector: 'app-order',
  styleUrl: './order.css',
  templateUrl: './order.html',
})
export class Order {

  private http = inject(HttpClient);

  cart = inject(CartService);

  private apiUrl = 'http://127.0.0.1:8000/api/orders/create/';

  Model = {
    customer_name: '',
    customer_phone: '',
    shipping_street: '',
    shipping_city: '',
    shipping_country: ''
  };

  submitted = false;
  isLoading = false;
  errorMessage = '';

  orderConfirmation: OrderData | null = null;

  Onsubmit(form: any): void {

    if (
      !form.valid ||
      this.cart.items().length === 0 ||
      this.isLoading
    ) {
      return;
    }

    const orderData = {
      customer_name: this.Model.customer_name.trim(),
      customer_phone: this.Model.customer_phone.trim(),
      shipping_street: this.Model.shipping_street.trim(),
      shipping_city: this.Model.shipping_city.trim(),
      shipping_country: this.Model.shipping_country.trim()
    };

    this.isLoading = true;
    this.errorMessage = '';

    this.http.post<OrderResponse>(this.apiUrl, orderData).subscribe({

      next: (response) => {

        // Supports both direct OrderSerializer responses
        // and responses wrapped inside { order: ... }.
        const order = response.order ?? response;

        if (
          order.id === undefined ||
          !order.items ||
          order.total_amount === undefined
        ) {
          this.isLoading = false;
          this.errorMessage =
            'The order was received, but its confirmation data is incomplete.';

          console.error('Unexpected order response:', response);
          return;
        }

        this.orderConfirmation = order as OrderData;

        this.submitted = true;
        this.isLoading = false;

        // Refresh cart after successful order creation.
        this.cart.getCart();

      },

      error: (error) => {

        this.isLoading = false;

        if (error.status === 401) {

          this.errorMessage =
            'Your session has expired. Please login again.';

        } else if (error.status === 400) {

          this.errorMessage =
            error.error?.error ||
            'Please check your information and cart.';

        } else if (error.status === 0) {

          this.errorMessage =
            'Cannot connect to the server.';

        } else {

          this.errorMessage =
            'Something went wrong while placing your order.';

        }

        console.error('Order error:', error);

      }

    });

  }

}