import { Routes } from '@angular/router';
import { Notfounddd } from './Components/error/error';
import { AuthGuard } from './Components/Services/auth.guard';
import { AdminGuard } from './Components/Services/admin.guard';

export const routes: Routes = [
    {path:"",redirectTo:"Home",pathMatch:'full'},

    {path:"Home",loadComponent:()=>import("./Components/home/home").then((c)=>c.Home)},

    {path:"Products",loadComponent:()=>import("./Components/Items/items").then((c)=>c.Items)},

    {
      path:"Addproduct",
      loadComponent:()=>import("./Components/edit/edit").then((c)=>c.Edit),
      canActivate: [AdminGuard]
    },

    {
      path: "itemdetails/:id",
      loadComponent: () => import("./Components/itemdetails/itemdetails")
        .then(c => c.Itemdetails)
    },

    {path: "Login",loadComponent: () => import("./Components/login/login").then(c => c.Login)},

    {path: "Register",loadComponent: () => import("./Components/register/register").then(c => c.Register)},

    {
      path: "Order",
      loadComponent: () => import("./Components/order/order").then(c => c.Order),
      canActivate: [AuthGuard]
    },

    {
      path:"Cart",
      loadComponent:()=>import("./Components/cart/cart").then((c)=>c.Cartpage),
      canActivate: [AuthGuard]
    },

    {path:"**",component:Notfounddd}
];