import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export const passwordMatchValidator: ValidatorFn = (formGroup: AbstractControl): ValidationErrors | null => {
  const password = formGroup.get('password');
  const confirmPassword = formGroup.get('confirmPassword');

  if (!password || !confirmPassword) {
    return null;
  }

  return password.value === confirmPassword.value ? null : { passwordMismatch: true };
};

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  selectedRole: string = 'JOB_SEEKER';
  isLoading: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.createForm();
  }

  ngOnInit(): void {
    this.registerForm.patchValue({ role: this.selectedRole });
  }

  createForm(): FormGroup {
    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      role: ['JOB_SEEKER', Validators.required],
      companyName: [''],
      description: [''],
      skills: [''],
      experience: [''],
      cvUrl: ['']
    }, { validators: passwordMatchValidator });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  getPasswordStrengthClass(): string {
    const password = this.registerForm.get('password')?.value;
    if (!password) return '';

    const strength = this.calculatePasswordStrength(password);
    switch (strength) {
      case 'weak': return 'strength-weak';
      case 'medium': return 'strength-medium';
      case 'strong': return 'strength-strong';
      default: return '';
    }
  }

  getPasswordStrengthText(): string {
    const password = this.registerForm.get('password')?.value;
    if (!password) return '';

    const strength = this.calculatePasswordStrength(password);
    switch (strength) {
      case 'weak': return 'Faible';
      case 'medium': return 'Moyen';
      case 'strong': return 'Fort';
      default: return '';
    }
  }

  calculatePasswordStrength(password: string): string {
    let score = 0;
    
    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (this.hasUpperCase(password)) score++;
    if (this.hasLowerCase(password)) score++;
    if (this.hasNumber(password)) score++;
    if (this.hasSpecialChar(password)) score++;
    
    if (score <= 2) return 'weak';
    if (score <= 4) return 'medium';
    return 'strong';
  }

  hasUpperCase(text: string): boolean {
    return /[A-Z]/.test(text);
  }

  hasLowerCase(text: string): boolean {
    return /[a-z]/.test(text);
  }

  hasNumber(text: string): boolean {
    return /[0-9]/.test(text);
  }

  hasSpecialChar(text: string): boolean {
    return /[!@#$%^&*(),.?":{}|<>]/.test(text);
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.markFormGroupTouched();
      
      if (this.registerForm.hasError('passwordMismatch')) {
        alert('❌ Les mots de passe ne correspondent pas.');
      }
      
      return;
    }

    this.isLoading = true;

    const formValue = this.registerForm.value;
    
    const registerData: any = {
      name: formValue.name,
      email: formValue.email,
      password: formValue.password,
      role: formValue.role
    };

    if (formValue.role === 'EMPLOYER') {
      registerData.employerProfile = {
        companyName: formValue.companyName,
        description: formValue.description,
        location: ''
      };
    } else {
      registerData.jobSeekerProfile = {
        skills: formValue.skills ? formValue.skills.split(',').map((s: string) => s.trim()) : [],
        cvUrl: formValue.cvUrl,
        experience: formValue.experience
      };
    }

    this.authService.register(registerData).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        alert('🎉 Inscription réussie !');
        this.router.navigate(['/login']);
      },
      error: (error: any) => {
        this.isLoading = false;
        const errorMessage = error.error?.message || error.message || 'Erreur lors de l\'inscription';
        alert(`❌ ${errorMessage}`);
      }
    });
  }

  onRoleChange(): void {
    this.selectedRole = this.registerForm.get('role')?.value;
    
    if (this.selectedRole === 'EMPLOYER') {
      this.registerForm.patchValue({
        skills: '',
        experience: '',
        cvUrl: ''
      });
    } else {
      this.registerForm.patchValue({
        companyName: '',
        description: ''
      });
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.registerForm.controls).forEach(key => {
      const control = this.registerForm.get(key);
      control?.markAsTouched();
    });
  }

  get name() { return this.registerForm.get('name'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get confirmPassword() { return this.registerForm.get('confirmPassword'); }
  get role() { return this.registerForm.get('role'); }
  get companyName() { return this.registerForm.get('companyName'); }
  get description() { return this.registerForm.get('description'); }
  get skills() { return this.registerForm.get('skills'); }
  get experience() { return this.registerForm.get('experience'); }
  get cvUrl() { return this.registerForm.get('cvUrl'); }
}