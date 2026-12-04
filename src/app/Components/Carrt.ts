import { Injectable, signal, computed } from '@angular/core';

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

@Injectable({ providedIn: 'root' })
export class CartService {

  items = signal<CartItem[]>(this.load());

  count = computed(() =>
    this.items().reduce((sum, i) => sum + i.quantity, 0)
  );

  total = computed(() =>
    this.items().reduce((sum, i) => sum + i.price * i.quantity, 0)
  );

  // Add Product
  add(product: any) {

    const list = [...this.items()];

    const size = product.selectedSize;
    const color = product.selectedColor;

    const productId = String(product.id);

    const cartItemId = `${productId}_${size}_${color}`;

    const existing = list.find(
      i => i.cartItemId === cartItemId
    );

    if (existing) {

      existing.quantity++;

    } else {

      list.push({
        id: productId,
        cartItemId,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        quantity: 1,
        selectedSize: size,
        selectedColor: color
      });

    }

    this.items.set(list);
    this.save();
  }

  // Increase Quantity
  increase(cartItemId: string) {

    this.items.set(
      this.items().map(i =>
        i.cartItemId === cartItemId
          ? { ...i, quantity: i.quantity + 1 }
          : i
      )
    );

    this.save();
  }

  // Decrease Quantity
  decrease(cartItemId: string) {

    this.items.set(
      this.items()
        .map(i =>
          i.cartItemId === cartItemId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
        .filter(i => i.quantity > 0)
    );

    this.save();
  }

  // Remove Product
  remove(cartItemId: string) {

    this.items.set(
      this.items().filter(i => i.cartItemId !== cartItemId)
    );

    this.save();
  }

  // Clear Cart
  clear() {
    this.items.set([]);
    this.save();
  }

  // Save Cart
  private save() {
    localStorage.setItem('cart', JSON.stringify(this.items()));
  }

  // Load Cart
  private load(): CartItem[] {

    try {

      const saved = JSON.parse(
        localStorage.getItem('cart') || '[]'
      );

      return saved.map((item: any) => ({

        id: String(item.id),

        cartItemId: item.cartItemId ||
          `${item.id}_${item.selectedSize || ''}_${item.selectedColor || ''}`,

        name: item.name || item.title || '',

        price: item.price,

        image_url: item.image_url || item.imageCover || '',

        quantity: item.quantity || 1,

        selectedSize: item.selectedSize || '',

        selectedColor: item.selectedColor || ''

      }));

    } catch {

      return [];

    }
  }
}