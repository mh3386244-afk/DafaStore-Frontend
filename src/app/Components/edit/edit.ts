import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-edit',
  styleUrl: './edit.css',
  templateUrl: './edit.html',
})
export class Edit {

  Model = {
    Tittle: "",
    Price: "",
    Category: "",
    Quantity: "",
    Describtion: "",
    ImageUrl: ""
  };

  imagePreview = signal<string>('');

  previewImage() {
    this.imagePreview.set(this.Model.ImageUrl);
  }

  Onsubmit(x: any) {
    if (x.valid) {
      console.log("the data is true ", this.Model);
    }
  }
}