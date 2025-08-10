import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../../../services/models';
import { Router } from '@angular/router';
import { UserService } from '../../../../services/services';
import { Save$Params } from '../../../../services/fn/user/save';

@Component({
  selector: 'app-inscription',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './inscription.component.html',
  styleUrl: './inscription.component.scss'
})
export class InscriptionComponent {
  registerForm: FormGroup;
  errorMessage: string="";

  constructor(private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      const newUserSaveParam: Save$Params={
        body:{
          firstName: this.registerForm.value.firstName,
        lastName: this.registerForm.value.lastName,
        email: this.registerForm.value.email,
        password: this.registerForm.value.password,
        }
      };
      console.log('Nouvel utilisateur inscrit :', newUserSaveParam);
      // Ici tu peux appeler ton service d'API pour l'enregistrement
      this.userService.save(newUserSaveParam).subscribe({
        next: (response) => {
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.errorMessage = "Échec d'enregistrement.";
          console.error(err);
        }
      });
    }
  }
}
