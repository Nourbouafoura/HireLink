// src/app/app-routing.module.ts (version mise à jour)
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { EmployerComponent } from './components/employer/employer.component';
import { JobseekerDashboardComponent } from './components/jobseeker-dashboard/jobseeker-dashboard.component';
import { AuthGuard } from './guards/auth.guard';
import { HomeComponent } from './components/home/home.component';
const routes: Routes = [
  { path: '', component: HomeComponent },  // 👈 page d’accueil
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
 
  { 
    path: 'employer/dashboard', 
    component: EmployerComponent,
    canActivate: [AuthGuard] 
  },
  { 
    path: 'jobseeker/dashboard', 
    component: JobseekerDashboardComponent,
    canActivate: [AuthGuard] 
  },
  { path: '**', redirectTo: '/dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }