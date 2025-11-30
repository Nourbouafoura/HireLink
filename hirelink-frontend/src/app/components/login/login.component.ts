// src/app/components/login/login.component.ts - CORRIGÉ
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.createForm();
  }

  createForm(): FormGroup {
    return this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      console.log('🔄 Tentative de connexion avec:', this.loginForm.value);
      
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          console.log('✅ Connexion réussie', response);
          this.isLoading = false;
          
          // Récupérer les données utilisateur stockées
          const user = this.authService.getUser();
          console.log('👤 Utilisateur connecté:', user);
          
          // Redirection intelligente selon le rôle
          this.redirectBasedOnRole(user);
        },
        error: (error) => {
          console.error('❌ Erreur de connexion complète:', error);
          console.error('Status:', error.status);
          console.error('Message:', error.message);
          console.error('URL:', error.url);
          console.error('Error body:', error.error);
          
          this.isLoading = false;
          this.errorMessage = this.getErrorMessage(error);
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private redirectBasedOnRole(user: any): void {
    if (!user) {
      console.warn('⚠️ Aucune donnée utilisateur, redirection par défaut');
      this.router.navigate(['/employer/dashboard']);
      return;
    }

    console.log(`🎯 Redirection pour le rôle: ${user.role}`);
    
    switch(user.role) {
      case 'EMPLOYER':
        console.log('➡️ Redirection vers employer/dashboard');
        this.router.navigate(['/employer/dashboard']);
        break;
      case 'JOB_SEEKER':
        console.log('➡️ Redirection vers jobseeker/dashboard');
        this.router.navigate(['/jobseeker/dashboard']);
        break;
      default:
        console.warn(`⚠️ Rôle inconnu: ${user.role}, redirection par défaut`);
        this.router.navigate(['/employer/dashboard']);
    }
  }

  private getErrorMessage(error: any): string {
    if (error.status === 0) {
      return 'Erreur de connexion au serveur. Vérifiez que Spring est démarré.';
    } else if (error.status === 401) {
      return 'Email ou mot de passe incorrect.';
    } else if (error.status === 403) {
      return 'Accès refusé. Vérifiez vos identifiants.';
    } else if (error.status === 404) {
      return 'Endpoint non trouvé. Vérifiez les URLs.';
    } else if (error.status === 500) {
      return 'Erreur interne du serveur.';
    } else {
      return `Erreur ${error.status}: ${error.error?.message || 'Erreur inconnue'}`;
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      this.loginForm.get(key)?.markAsTouched();
    });
  }
}