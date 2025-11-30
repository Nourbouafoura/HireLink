// job-offer.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class JobOfferService {

  private apiUrl = '/api/job-offers';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // Créer une offre
  createJobOffer(offer: any): Observable<any> {
    return this.http.post(this.apiUrl, offer, { headers: this.getHeaders() });
  }

  // Récupérer toutes les offres (admin)
  getAllOffers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/all`, { headers: this.getHeaders() });
  }

  // Récupérer les offres publiques
  getPublicOffers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/public`);
  }

  // Récupérer mes offres
  getMyOffers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/my-offers`, { headers: this.getHeaders() });
  }

  // Récupérer mes offres actives
  getMyActiveOffers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/my-offers/active`, { headers: this.getHeaders() });
  }

  // Récupérer une offre par ID
  getOfferById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  // Récupérer une offre avec ses candidatures
  getOfferWithApplications(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/with-applications`, { headers: this.getHeaders() });
  }

  // Mettre à jour une offre
  updateOffer(id: string, offer: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, offer, { headers: this.getHeaders() });
  }

  // Activer une offre
  activateOffer(id: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/activate`, {}, { headers: this.getHeaders() });
  }

  // Désactiver une offre
  deactivateOffer(id: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/deactivate`, {}, { headers: this.getHeaders() });
  }

  // Supprimer une offre
  deleteOffer(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  // Récupérer mes offres avec statistiques
  getMyOffersWithStats(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/my-offers/with-stats`, { headers: this.getHeaders() });
  }
}