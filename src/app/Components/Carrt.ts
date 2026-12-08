import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

export interface CartItem {
  id: string;
  cartItemId: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

interface BackendCartItem {
  id: number;
  product: number;
  product_name: string;
  product_price: string;
  product_image_url: string;
  quantity: number;
  size: string;
  color: string;
  subtotal: string;
}

interface BackendCart {
  id: number;
  items: BackendCartItem[];
  total_price: string;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private http = inject(HttpClient);

  private apiUrl = 'http://127.0.0.1:8000/api/cart/';
  private backendUrl = 'http://127.0.0.1:8000';

  items = signal<CartItem[]>([]);

  count = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  total = computed(() =>
    this.items().reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    )
  );


  private getImageUrl(imageUrl: string): string {

    if (!imageUrl) return '';

   
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }

    if (imageUrl.startsWith('/')) {
      return `${this.backendUrl}${imageUrl}`;
    }

    return `${this.backendUrl}/${imageUrl}`;
  }

 
  private mapItem(item: BackendCartItem): CartItem {
    return {
      id: String(item.product),
      cartItemId: String(item.id),
      name: item.product_name,
      price: Number(item.product_price),
      image_url: this.getImageUrl(item.product_image_url),
      quantity: item.quantity,
      selectedSize: item.size,
      selectedColor: item.color
    };
  }

  // Get Cart
  getCart() {
    this.http.get<BackendCart>(this.apiUrl).subscribe({
      next: (response) => {
        this.items.set(response.items.map(item => this.mapItem(item)));
      },
      error: (error) => {
        console.error('Failed to load cart:', error);
      }
    });
  }

  // Add Product
  add(product: any) {

    const body = {
      product: Number(product.id),
      quantity: 1,
      size: product.selectedSize,
      color: product.selectedColor
    };

    this.http.post(this.apiUrl + 'add/', body).subscribe({
      next: () => {
        this.getCart();
      },
      error: (error) => {
        console.error('Failed to add product:', error);
      }
    });
  }

  // Increase Quantity
  increase(cartItemId: string) {

    const item = this.items().find(
      i => i.cartItemId === cartItemId
    );

    if (!item) return;

    this.updateQuantity(cartItemId, item.quantity + 1);
  }

  // Decrease Quantity
  decrease(cartItemId: string) {

    const item = this.items().find(
      i => i.cartItemId === cartItemId
    );

    if (!item) return;

    if (item.quantity <= 1) {
      this.remove(cartItemId);
      return;
    }

    this.updateQuantity(cartItemId, item.quantity - 1);
  }

  // Update Quantity
  private updateQuantity(cartItemId: string, quantity: number) {

    this.http.patch(
      `${this.apiUrl}items/${cartItemId}/`,
      { quantity }
    ).subscribe({
      next: () => {
        this.getCart();
      },
      error: (error) => {
        console.error('Failed to update quantity:', error);
      }
    });
  }

  // Remove Product
  remove(cartItemId: string) {

    this.http.delete(
      `${this.apiUrl}items/${cartItemId}/remove/`
    ).subscribe({
      next: () => {
        this.getCart();
      },
      error: (error) => {
        console.error('Failed to remove item:', error);
      }
    });
  }

  // Clear Cart
  clear() {

    const currentItems = this.items();

    if (currentItems.length === 0) return;

    const requests = currentItems.map(item =>
      this.http.delete(
        `${this.apiUrl}items/${item.cartItemId}/remove/`
      )
    );

    forkJoin(requests).subscribe({
      next: () => {
        this.items.set([]);
      },
      error: (error) => {
        console.error('Failed to clear cart:', error);
        this.getCart();
      }
    });
  }
}