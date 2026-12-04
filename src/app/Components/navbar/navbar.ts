import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../Carrt';
import { AuthService } from '../../Components/Services/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {

  cart = inject(CartService);
  auth = inject(AuthService);

  logout() {
    this.auth.logout();
  }

}