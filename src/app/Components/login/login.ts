import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  Model = {
    email: "",
    password: ""
  };

  Onsubmit(x: any) {
    if (x.valid) {

      const loginData = {
        email: this.Model.email.trim().toLowerCase(),
        password: this.Model.password
      };

      console.log("Login data:", loginData);

    }
  }

}