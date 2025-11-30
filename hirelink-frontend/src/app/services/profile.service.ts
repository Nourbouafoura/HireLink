// profile.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  private apiUrl = '/api/users';

  constructor(private http: HttpClient) { }

  // Méthodes par EMAIL
  updateEmployerProfileByEmail(email: string, profile: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/by-email/${email}/employer-profile`, profile);
  }

  updateJobSeekerProfileByEmail(email: string, profile: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/by-email/${email}/jobseeker-profile`, profile);
  }

  getUserProfileByEmail(email: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/by-email/${email}`);
  }

  // Gardez les méthodes par ID si nécessaire
  updateEmployerProfile(userId: string, profile: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${userId}/employer-profile`, profile);
  }

  updateJobSeekerProfile(userId: string, profile: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${userId}/jobseeker-profile`, profile);
  }

  getUserProfile(userId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${userId}`);
  }
    updateProfileImage(email: string, imageData: string | null): Observable<any> {
    return this.http.put(`${this.apiUrl}/by-email/${email}/profile-image`, { image: imageData });}
}