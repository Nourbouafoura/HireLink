import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api/auth';
  private tokenSubject: BehaviorSubject<string | null>;
  private currentUserSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  
  // AJOUTER CETTE PROPRIÉTÉ PUBLIQUE
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const existingToken = this.getToken();
    this.tokenSubject = new BehaviorSubject<string | null>(existingToken);
    console.log('🔄 AuthService initialisé avec token:', existingToken ? 'OUI' : 'NON');
    
    // Charger l'utilisateur au démarrage
    const storedUser = this.getUser();
    if (storedUser) {
      this.currentUserSubject.next(storedUser);
    }
  }

  // Méthode de login
  login(credentials: {email: string, password: string}): Observable<any> {
    console.log('🔄 Tentative de connexion avec:', credentials);
    
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((response: any) => {
        console.log('✅ Response from login:', response);
        
        if (response.token) {
          // Stocker le token
          localStorage.setItem('token', response.token);
          this.tokenSubject.next(response.token);
          
          const userData = {
            id: credentials.email,
            name: response.name,
            role: response.role,
            email: credentials.email,
            jobSeekerProfile: response.jobSeekerProfile,
            employerProfile: response.employerProfile
          };
          
          localStorage.setItem('currentUser', JSON.stringify(userData));
          this.currentUserSubject.next(userData);
          
          console.log('👤 Utilisateur stocké avec EMAIL comme ID:', userData);
        }
      }),
      catchError((error) => {
        console.error('❌ Erreur login:', error);
        return of(error);
      })
    );
  }

  // Méthode d'inscription
  register(registerData: RegisterRequest): Observable<any> {
    console.log('🔄 Tentative d\'inscription avec:', registerData);
    return this.http.post(`${this.apiUrl}/register`, registerData);
  }

  // Vérifier le token
  verifyToken(): Observable<boolean> {
    const token = this.getToken();
    if (!token) {
      return of(false);
    }
    
    return this.http.get(`${this.apiUrl}/verify`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  // Observable pour le token
  getTokenObservable(): Observable<string | null> {
    return this.tokenSubject.asObservable();
  }

  getUser(): any {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.tokenSubject.next(null);
    this.currentUserSubject.next(null);
    console.log('🚪 Utilisateur déconnecté');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const isLoggedIn = !!token;
    console.log('🔐 Vérification connexion - Token présent:', isLoggedIn);
    return isLoggedIn;
  }

  checkInitialAuthState(): void {
    const token = this.getToken();
    console.log('🔍 Vérification état auth initial:', token ? 'connecté' : 'déconnecté');
    this.tokenSubject.next(token);
    
    const user = this.getUser();
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  updateCurrentUser(user: any): void {
    const updatedUser = {
      ...user,
      id: user.email
    };
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    this.currentUserSubject.next(updatedUser);
    console.log('✅ Utilisateur mis à jour avec EMAIL comme ID:', updatedUser);
  }

  getCurrentUserObservable(): Observable<any> {
    return this.currentUserSubject.asObservable();
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    const isAuth = !!token;
    console.log('🔐 Utilisateur authentifié:', isAuth);
    return isAuth;
  }

  getUserId(): string {
    const user = this.getUser();
    
    if (user?.id && !user.id.includes('@')) {
      return user.id;
    }
    
    if (user?.email) {
      console.warn('⚠️ Utilisation de l\'email comme ID utilisateur');
      return user.email;
    }
    
    if (user?.id) {
      return user.id;
    }
    
    throw new Error('Utilisateur non connecté');
  }

  // Méthode utilitaire pour debug
  debugUser(): void {
    const user = this.getUser();
    console.log('🔍 DEBUG User:', {
      id: user?.id,
      email: user?.email,
      idType: typeof user?.id,
      idEqualsEmail: user?.id === user?.email
    });
  }
}