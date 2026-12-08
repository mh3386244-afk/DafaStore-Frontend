
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../Carrt';

@Component({
  imports: [RouterLink],
  selector: 'app-cartpage',
  styleUrl: './cart.css',
  templateUrl: './cart.html',
})
export class Cartpage implements OnInit {

  cart = inject(CartService);

  ngOnInit(): void {
    this.cart.getCart();
  }
}
