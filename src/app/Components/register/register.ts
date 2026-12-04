import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [FormsModule],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {

  Model = {
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: ""
  };

  Onsubmit(x: any) {

    if (x.valid && this.Model.password === this.Model.confirm_password) {

      const registerData = {
        full_name: this.Model.full_name.trim(),
        email: this.Model.email.trim().toLowerCase(),
        phone: this.Model.phone,
        password: this.Model.password,
        confirm_password: this.Model.confirm_password
      };

      console.log("Register data:", registerData);

    }

  }

}