// src/app/app.component.ts
import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from './services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  isLoggedIn = false;
  currentRoute = '';
  currentUser: any = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('🚀 AppComponent initialisé');
    
    // Vérifier l'état initial AU DÉMARRAGE
    this.checkAuthState();
    
    // Surveiller l'état de connexion via le token
    this.authService.getTokenObservable().subscribe(token => {
      console.log('🔄 TokenObservable émis:', token ? 'token présent' : 'token absent');
      this.isLoggedIn = !!token;
      if (token) {
        this.currentUser = this.authService.getUser();
        console.log('👤 Utilisateur connecté:', this.currentUser);
      } else {
        this.currentUser = null;
        console.log('👤 Utilisateur déconnecté');
      }
    });

    // Surveiller les changements de route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
        console.log('📍 Route changée:', event.url);
      });
  }

  private checkAuthState(): void {
    const token = this.authService.getToken();
    console.log('🔍 État auth au démarrage:', token ? 'connecté' : 'déconnecté');
    
    // Forcer la mise à jour du BehaviorSubject
    if (token && !this.isLoggedIn) {
      console.log('🔄 Forcer mise à jour état connecté');
      this.authService.getTokenObservable(); // Cela déclenchera l'émission
    }
  }
 isHomePage(): boolean {
    return this.router.url === '/';
  }
  logout() {
    console.log('📤 Déconnexion demandée');
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}