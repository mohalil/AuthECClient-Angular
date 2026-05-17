import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { CommonModule, NgIf } from '@angular/common';
import { FirstkeyPipe } from '../../shared/pipes/firstkey.pipe';
import { AuthService } from '../../shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-registration',
  imports: [ReactiveFormsModule, NgIf,CommonModule,FirstkeyPipe,RouterLink],
  templateUrl: './registration.component.html',
  styles: ``
})
export class RegistrationComponent {
constructor(private service:AuthService,
  private toastr: ToastrService) { }
formBuilder = inject(FormBuilder);
isSubmitted:Boolean = false;
passwordMatchValidator:ValidatorFn = (control: AbstractControl):null => {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if(password && confirmPassword && password.value !== confirmPassword.value)
    confirmPassword?.setErrors({passwordMismatch: true})
  else
    confirmPassword?.setErrors(null); 
  
  return null;
}
form = this.formBuilder.group({
  fullName: ['',Validators.required],
  email: ['',[Validators.required,Validators.email]],
  password: ['',[Validators.required, Validators.minLength(6),
    Validators.pattern(/(?=.*[^a-zA-Z0-9])/)]] ,
  confirmPassword: ['']  
}, {validators: this.passwordMatchValidator})



onSubmit(){
  this.isSubmitted = true;
  if(this.form.valid){
    this.service.createUser(this.form.value)
    .subscribe({
      next: (res:any) =>{
        if(res.succeeded){
          this.form.reset();
          this.isSubmitted = false;
          this.toastr.success('User created successfully!', 'Registration Success');
        }
        console.log('success',res);
      },
      error: err => {
        if(err.error.errors){
          err.error.errors.forEach((x:any)=>{
            switch(x.code){
              case 'DuplicateUserName':                
                break;
              case 'DuplicateEmail':
                this.toastr.error('Email is already taken. Please choose a different email.', 'Registration Error');
                break;
              default: 
                this.toastr.error('Contact the Developer', 'Registration Error')
                console.log('Unhandled error code:', x.code, 'Description:', x.description);
                break;

            }
          })  
        }else{
          console.log('An unexpected error occurred:', err);
        }
                      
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
