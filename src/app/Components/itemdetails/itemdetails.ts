import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { CartService } from '../Carrt';
import { AuthService } from '../Services/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-itemdetails',
  styleUrl: './itemdetails.css',
  templateUrl: './itemdetails.html',
})
export class Itemdetails implements OnInit {

  product = signal<any>(null);

  loading = signal(true);
  error = signal(false);

  selectedSize = signal<string>('');
  selectedColor = signal<string>('');

  sizeError = signal(false);
  colorError = signal(false);

  added = signal(false);

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private cart: CartService,
    private auth: AuthService,
    private router: Router
  ) {}

  selectSize(size: string) {
    this.selectedSize.set(size);
    this.sizeError.set(false);
  }

  selectColor(color: string) {
    this.selectedColor.set(color);
    this.colorError.set(false);
  }

  addToCart() {

    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/Login']);
      return;
    }

    const currentProduct = this.product();

    if (!currentProduct) return;

    if (!this.selectedSize()) {
      this.sizeError.set(true);
    }

    if (!this.selectedColor()) {
      this.colorError.set(true);
    }

    if (!this.selectedSize() || !this.selectedColor()) {
      return;
    }

    const productWithOptions = {
      ...currentProduct,
      selectedSize: this.selectedSize(),
      selectedColor: this.selectedColor()
    };

    this.cart.add(productWithOptions);

    this.added.set(true);

    this.sizeError.set(false);
    this.colorError.set(false);

    setTimeout(() => {
      this.added.set(false);
    }, 2000);

  }

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error.set(true);
      this.loading.set(false);
      return;
    }

    this.http.get<any>(
      `http://127.0.0.1:8000/api/products/${id}/`
    ).subscribe({

      next: (res) => {
        this.product.set(res);
        this.loading.set(false);
      },

      error: (err) => {
        console.log('Error:', err);
        this.error.set(true);
        this.loading.set(false);
      }

    });

  }

}