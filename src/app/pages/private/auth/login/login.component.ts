import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { InputComponent } from 'src/app/shared/components/input/input.component';
import { ButtonComponent } from 'src/app/shared/components/button/button.component';
import { AuthUseCase } from 'src/app/core/auth/domain/use-case';
import { IAuth } from 'src/app/core/auth/domain/interfaces';
import { JwtService } from 'src/app/auth/jwt.service';

// Define the structure of the login form for strong typing
interface LoginForm {
  email: FormControl<string>;
  password: FormControl<string>;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [ReactiveFormsModule, ButtonComponent, InputComponent],
})
export class LoginComponent {
  private authUseCase = inject(AuthUseCase);
  private jwtService = inject(JwtService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  loginForm: FormGroup<LoginForm>;

  constructor() {
    this.loginForm = this.fb.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  // Accessors for form controls for cleaner template access
  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authUseCase
      .login(this.loginForm.value as IAuth.LoginRequest)
      .subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if(response.isSuccess){ 
            this.jwtService.setToken(response.data.token);
            this.router.navigate(['/admin']);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set(error.message);
        },
      });
  }

  goToCatalog(): void {
    this.router.navigate(['/catalog']);
  }
}
