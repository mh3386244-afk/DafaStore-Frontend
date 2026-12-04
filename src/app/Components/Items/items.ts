import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  selector: 'app-items',
  styleUrl: './items.css',
  templateUrl: './items.html'
})
export class Items implements OnInit {

  data = signal<any[]>([]);

  loading = signal<boolean>(true);

  error = signal<string>('');

  constructor(private userservice: HttpClient) {}

  ngOnInit(): void {
    this.get_data();
  }

  get_data() {

    this.loading.set(true);
    this.error.set('');

    this.userservice
      .get<any[]>('http://127.0.0.1:8000/api/products/')
      .subscribe({

        next: (res) => {

          this.data.set(res);

          this.loading.set(false);

          console.log("DATA:", this.data());
          console.log("LENGTH:", this.data().length);

        },

        error: (err) => {

          console.log("Error:", err);

          this.error.set(
            'Something went wrong while loading products. Please try again.'
          );

          this.loading.set(false);

        }

      });

  }

}