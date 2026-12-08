import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ProductService, Product } from '../Services/product.service';
import { AuthService } from '../Services/auth.service';

interface ProductColor {
  name: string;
  code: string;
}

@Component({
  selector: 'app-edit',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './edit.html',
  styleUrl: './edit.css'
})
export class Edit implements OnInit {

  private productService = inject(ProductService);
  private authService = inject(AuthService);

  products = signal<Product[]>([]);
  imagePreview = signal<string>('');

  isEditing = signal<boolean>(false);
  editingId: number | null = null;

  isAdmin = this.authService.isAdmin;

  Model = {
    name: '',
    description: '',
    price: '',
    image_url: '',
    sizes: 'M, L, XL, 2XL',
    colors: '',
    stock_quantity: ''
  };

  // Supported color names and their HEX codes
  private colorCodes: Record<string, string> = {
    black: '#000000',
    white: '#FFFFFF',
    red: '#FF0000',
    blue: '#0000FF',
    green: '#008000',
    yellow: '#FFFF00',
    orange: '#FFA500',
    purple: '#800080',
    pink: '#FFC0CB',
    gray: '#808080',
    grey: '#808080',
    brown: '#A52A2A',
    navy: '#000080',
    beige: '#F5F5DC'
  };

  ngOnInit(): void {
    this.loadProducts();
  }

  // Get all products
  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products.set(data);
      },
      error: (error) => {
        console.error('Error loading products:', error);
      }
    });
  }

  // Image preview
  previewImage(): void {
    this.imagePreview.set(this.Model.image_url);
  }

  // Convert color names into objects
  private convertColors(colors: string): ProductColor[] {

    return colors
      .split(',')
      .map(color => color.trim())
      .filter(Boolean)
      .map(color => {

        const parts = color.split(':');
        const name = parts[0].trim();

        const code = parts[1]?.trim() || this.colorCodes[name.toLowerCase()];

        if (!code || !/^#[0-9A-Fa-f]{6}$/.test(code)) {
          throw new Error(`Invalid color: ${name}`);
        }

        return {
          name,
          code
        };
      });
  }

  // Get color names for display
  getColorNames(colors: ProductColor[]): string {
    return colors?.map(color => color.name).join(', ') || '';
  }

  // Add or Update product
  Onsubmit(form: NgForm): void {

    if (form.invalid || !this.isAdmin()) return;

    const priceText = String(this.Model.price).trim();

    if (!/^\d+(\.\d{1,2})?$/.test(priceText)) {
      alert('Price must have no more than 2 decimal places.');
      return;
    }

    let colors: ProductColor[];

    try {
      colors = this.convertColors(this.Model.colors);
    } catch (error) {
      alert((error as Error).message +
        '. Use a supported color name or Name:#HEXCODE.');
      return;
    }

    const product: Product = {
      name: this.Model.name,
      description: this.Model.description,
      price: Number(priceText),
      image_url: this.Model.image_url,
      sizes: this.Model.sizes
        .split(',')
        .map(size => size.trim())
        .filter(Boolean),
      colors,
      stock_quantity: Number(this.Model.stock_quantity)
    };

    if (this.isEditing() && this.editingId !== null) {

      this.productService.updateProduct(this.editingId, product).subscribe({
        next: () => {
          alert('Product updated successfully!');
          this.loadProducts();
          this.resetForm(form);
        },
        error: (error) => {
          console.error('Update error:', error.error);
          alert('Error updating product. Check Console for details.');
        }
      });

    } else {

      this.productService.addProduct(product).subscribe({
        next: () => {
          alert('Product added successfully!');
          this.loadProducts();
          this.resetForm(form);
        },
        error: (error) => {
          console.error('Add error:', error.error);
          alert('Error adding product. Check Console for details.');
        }
      });

    }
  }

  // Edit product
  editProduct(product: Product): void {

    if (!this.isAdmin() || !product.id) return;

    this.isEditing.set(true);
    this.editingId = product.id;

    this.Model = {
      name: product.name,
      description: product.description,
      price: String(product.price),
      image_url: product.image_url,
      sizes: product.sizes.join(', '),
      colors: this.getColorNames(product.colors),
      stock_quantity: String(product.stock_quantity)
    };

    this.imagePreview.set(product.image_url);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Delete product
  deleteProduct(id: number): void {

    if (!this.isAdmin()) return;

    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        alert('Product deleted successfully!');
        this.loadProducts();
      },
      error: (error) => {
        console.error('Delete error:', error.error);
        alert('Error deleting product. Check Console for details.');
      }
    });
  }

  // Reset form
  resetForm(form?: NgForm): void {

    this.Model = {
      name: '',
      description: '',
      price: '',
      image_url: '',
      sizes: 'M, L, XL, 2XL',
      colors: '',
      stock_quantity: ''
    };

    this.imagePreview.set('');
    this.isEditing.set(false);
    this.editingId = null;

    form?.resetForm();
  }
}