import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatService } from '../../../services/services/chat.service';
import { UserService } from '../../../services/services';
import { CommonModule } from '@angular/common';
import { AuthenticationRequest } from '../../../services/models';
import { Authentification$Params } from '../../../services/fn/user/authentification';

@Component({
  selector: 'app-connexion',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.scss'
})
export class ConnexionComponent {
  loginForm: FormGroup;
  errorMessage = '';
  loading = false;
  authenticationRequest:  Authentification$Params={
      body: {
      login: '',
      password: ''
     }
  };
  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }
  isInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control && control.invalid && control.touched);
  }
  goToRegister(): void {
    this.router.navigate(['/register']);
  }
  onSubmit(): void {
    if (this.loginForm.invalid) return;

    const { username, password } = this.loginForm.value;
    this.loading = true;
    this.authenticationRequest.body.login=username;
    this.authenticationRequest.body.password=password;
    this.userService.authentification(this.authenticationRequest).subscribe({
      next: (response) => {
        this.loading = false;

        // Sauvegarde dans le localStorage
        localStorage.setItem("connectUser", JSON.stringify(response));

        // Redirection après login
        this.router.navigate(['']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'Échec de la connexion. Vérifie tes identifiants.';
        console.error("error while connecting",err);
      }
    });

  }
}
