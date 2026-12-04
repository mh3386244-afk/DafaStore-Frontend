import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../Carrt';

@Component({
  imports: [RouterLink],
  selector: 'app-cartpage',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cartpage {
  cart = inject(CartService);
}