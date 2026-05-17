import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  imports: [CommonModule,ReactiveFormsModule,RouterLink],
  templateUrl: './login.component.html',
  styles: ``
})
export class LoginComponent {
constructor(private service: AuthService, private router: Router,private toastr:ToastrService) { }
formBuilder = inject(FormBuilder);
isSubmitted:Boolean = false;

form = this.formBuilder.group({  
  email: ['',Validators.required],
  password: ['',Validators.required]
  
})

onSubmit(){
 this.isSubmitted = true;
 if(this.form.valid){
  this.service.signin(this.form.value).subscribe({
    next: (res:any) => {
      localStorage.setItem('token', res.token);
      this.router.navigate(['/dashboard']);
    },
    error: (err:any) => {
      if(err.status == 400){
        this.toastr.error('Invalid email or password', 'Login Failed');
      }else
        console.log('Error during login',err);
    }

  })
 }
}

hasDisplayableError(controlName:string):Boolean{
  const control = this.form.get(controlName);
  return Boolean(control?.invalid && 
    (this.isSubmitted || control?.touched)) 
}

}
