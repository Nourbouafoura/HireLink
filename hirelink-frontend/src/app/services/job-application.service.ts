import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

export interface JobApplication {
  id: string;
  jobOfferId: string;
  jobSeekerId: string;
  jobSeekerEmail: string;
  jobSeekerName: string;
  jobTitle: string;
  companyName: string;
  employerId: string;
  employerEmail: string;
  status: string;
  appliedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobApplicationService {
  private baseUrl = '/api/job-applications';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  applyToJob(jobOfferId: string): Observable<any> {
    console.log('🔄 Application à l\'offre:', jobOfferId);
    
    const currentUser = this.authService.getUser();
    if (!currentUser?.id) {
      return throwError(() => new Error('Utilisateur non connecté'));
    }

    const applicationData = {
      jobOfferId: jobOfferId,
      jobSeekerId: currentUser.id
    };

    console.log('📤 Données envoyées:', applicationData);

    return this.http.post(
      `${this.baseUrl}/apply`,
      applicationData,
      { 
        headers: this.getAuthHeaders(),
        observe: 'response'
      }
    ).pipe(
      tap((response: any) => {
        console.log('✅ Candidature réussie:', response);
        
        if (response.body?.application) {
          const application = response.body.application;
          
          // Créer la notification pour l'employeur
          this.notificationService.notifyApplicationSubmitted({
            employerId: application.employerId,
            employerEmail: application.employerEmail,
            jobSeekerName: application.jobSeekerName,
            jobTitle: application.jobTitle,
            applicationId: application.id
          }).subscribe({
            next: (notification) => {
              console.log('✅ Notification employeur créée:', notification);
            },
            error: (error) => {
              console.error('❌ Erreur notification employeur:', error);
            }
          });
        }
      }),
      catchError(this.handleDetailedError)
    );
  }

  updateApplicationStatus(applicationId: string, newStatus: string): Observable<any> {
    console.log('🔄 Mise à jour statut:', applicationId, newStatus);
    
    return this.http.put(
      `${this.baseUrl}/${applicationId}/status`,
      { status: newStatus },
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap((response: any) => {
        console.log('✅ Statut mis à jour:', response);
        
        if (response.application) {
          // Créer la notification pour le job seeker
          this.notificationService.notifyApplicationStatusChanged({
            jobSeekerId: response.application.jobSeekerId,
            jobSeekerEmail: response.application.jobSeekerEmail,
            jobTitle: response.application.jobTitle,
            companyName: response.application.companyName,
            newStatus: newStatus,
            applicationId: applicationId
          }).subscribe({
            next: (notification) => {
              console.log('✅ Notification statut créée:', notification);
            },
            error: (error) => {
              console.error('❌ Erreur notification statut:', error);
            }
          });
        }
      }),
      catchError(this.handleError)
    );
  }

  // Autres méthodes inchangées...
  getJobSeekerApplications(): Observable<JobApplication[]> {
    return this.http.get<JobApplication[]>(
      `${this.baseUrl}/my-applications`,
      { headers: this.getAuthHeaders() }
    ).pipe(catchError(this.handleError));
  }

  getEmployerApplications(): Observable<JobApplication[]> {
    return this.http.get<JobApplication[]>(
      `${this.baseUrl}/employer/applications`,
      { headers: this.getAuthHeaders() }
    ).pipe(catchError(this.handleError));
  }

  getApplicationsForJob(jobOfferId: string): Observable<JobApplication[]> {
    return this.http.get<JobApplication[]>(
      `${this.baseUrl}/job/${jobOfferId}`,
      { headers: this.getAuthHeaders() }
    ).pipe(catchError(this.handleError));
  }

  getApplicationCountForJob(jobOfferId: string): Observable<number> {
    return this.http.get<number>(
      `${this.baseUrl}/job/${jobOfferId}/count`,
      { headers: this.getAuthHeaders() }
    ).pipe(catchError(this.handleError));
  }

  private handleDetailedError(error: HttpErrorResponse): Observable<never> {
    console.error('❌ Erreur détaillée JobApplicationService:', {
      status: error.status,
      statusText: error.statusText,
      url: error.url,
      error: error.error
    });
    
    let errorMessage = 'Erreur lors de la candidature';
    
    if (error.status === 400) {
      errorMessage = 'Données invalides envoyées au serveur';
    } else if (error.status === 403) {
      errorMessage = 'Accès refusé - Problème d\'authentification';
    } else if (error.status === 409) {
      errorMessage = 'Vous avez déjà postulé à cette offre';
    } else if (error.status === 401) {
      errorMessage = 'Session expirée - Veuillez vous reconnecter';
      this.authService.logout();
    }
    
    return throwError(() => new Error(errorMessage));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('❌ Erreur JobApplicationService:', error);
    
    let errorMessage = 'Une erreur est survenue';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      errorMessage = `Erreur ${error.status}: ${error.error?.message || error.message}`;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}