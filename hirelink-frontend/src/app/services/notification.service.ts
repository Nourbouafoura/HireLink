import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface Notification {
  id: string;
  userId: string;
  userEmail: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  relatedEntityId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private baseUrl = '/api/notifications';
  
  // Subjects pour la gestion en temps réel
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  
  // Observables publics
  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();

  // AJOUTER CES GETTERS PUBLICS pour accéder aux valeurs actuelles
  public get currentNotifications(): Notification[] {
    return this.notificationsSubject.value;
  }

  public get currentUnreadCount(): number {
    return this.unreadCountSubject.value;
  }

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Recharger les notifications quand l'utilisateur change
    this.authService.currentUser$.subscribe((user: any) => {
      if (user && user.id) {
        this.loadUserNotifications(user.id);
        this.loadUnreadCount(user.id);
      } else {
        this.clearNotifications();
      }
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // === MÉTHODES PRINCIPALES AVEC MISE À JOUR AUTOMATIQUE ===
  
  loadUserNotifications(userId: string): void {
    this.http.get<Notification[]>(
      `${this.baseUrl}/user/${userId}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      catchError(this.handleError)
    ).subscribe({
      next: (notifications) => {
        this.notificationsSubject.next(notifications);
      },
      error: (error: any) => {
        console.error('Erreur chargement notifications:', error);
        this.notificationsSubject.next([]);
      }
    });
  }

  loadUnreadCount(userId: string): void {
    this.http.get<{count: number}>(
      `${this.baseUrl}/user/${userId}/unread-count`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      catchError(this.handleError)
    ).subscribe({
      next: (response) => {
        this.unreadCountSubject.next(response.count || 0);
      },
      error: (error: any) => {
        console.error('Erreur compteur notifications:', error);
        this.unreadCountSubject.next(0);
      }
    });
  }

  // === MÉTHODES AVEC MISE À JOUR IMMÉDIATE ===
  
  getUserNotifications(userId: string): Observable<Notification[]> {
    return this.http.get<Notification[]>(
      `${this.baseUrl}/user/${userId}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(notifications => this.notificationsSubject.next(notifications)),
      catchError(this.handleError)
    );
  }

  getUnreadNotifications(userId: string): Observable<Notification[]> {
    return this.http.get<Notification[]>(
      `${this.baseUrl}/user/${userId}/unread`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      catchError(this.handleError)
    );
  }

  getUnreadCountObservable(userId: string): Observable<{count: number}> {
    return this.http.get<{count: number}>(
      `${this.baseUrl}/user/${userId}/unread-count`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(response => this.unreadCountSubject.next(response.count || 0)),
      catchError(this.handleError)
    );
  }

  markAsRead(notificationId: string): Observable<Notification> {
    return this.http.put<Notification>(
      `${this.baseUrl}/${notificationId}/read`, 
      {},
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(updatedNotification => {
        // Mettre à jour la liste localement
        const currentNotifications = this.notificationsSubject.value;
        const updatedNotifications = currentNotifications.map(notification =>
          notification.id === notificationId ? updatedNotification : notification
        );
        this.notificationsSubject.next(updatedNotifications);
        
        // Mettre à jour le compteur
        const newUnreadCount = updatedNotifications.filter(n => !n.read).length;
        this.unreadCountSubject.next(newUnreadCount);
      }),
      catchError(this.handleError)
    );
  }

  markAllAsRead(userId: string): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/user/${userId}/read-all`, 
      {},
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(() => {
        // Marquer toutes comme lues localement
        const currentNotifications = this.notificationsSubject.value;
        const updatedNotifications = currentNotifications.map(notification => ({
          ...notification,
          read: true
        }));
        this.notificationsSubject.next(updatedNotifications);
        this.unreadCountSubject.next(0);
      }),
      catchError(this.handleError)
    );
  }

  createNotification(notificationData: any): Observable<Notification> {
    return this.http.post<Notification>(
      this.baseUrl, 
      notificationData,
      { headers: this.getAuthHeaders() }
    ).pipe(
      tap(newNotification => {
        // Ajouter la nouvelle notification à la liste
        const currentNotifications = this.notificationsSubject.value;
        const updatedNotifications = [newNotification, ...currentNotifications];
        this.notificationsSubject.next(updatedNotifications);
        
        // Mettre à jour le compteur si non lu
        if (!newNotification.read) {
          this.unreadCountSubject.next(this.unreadCountSubject.value + 1);
        }
      }),
      catchError(this.handleError)
    );
  }

  // === MÉTHODES SPÉCIFIQUES ===
  
  notifyApplicationSubmitted(applicationData: any): Observable<Notification> {
    const notificationData = {
      userId: applicationData.employerId,
      userEmail: applicationData.employerEmail,
      title: 'Nouvelle candidature',
      message: `${applicationData.jobSeekerName} a postulé à votre offre "${applicationData.jobTitle}"`,
      type: 'APPLICATION_SUBMITTED',
      relatedEntityId: applicationData.applicationId
    };
    
    return this.createNotification(notificationData);
  }

  notifyApplicationStatusChanged(applicationData: any): Observable<Notification> {
    const statusMessages: { [key: string]: string } = {
      'accepted': 'a accepté votre candidature pour',
      'rejected': 'a refusé votre candidature pour', 
      'reviewed': 'a consulté votre candidature pour'
    };

    const statusMessage = statusMessages[applicationData.newStatus] || 'a mis à jour le statut de votre candidature pour';
    const message = `${applicationData.companyName} ${statusMessage} "${applicationData.jobTitle}"`;

    const notificationData = {
      userId: applicationData.jobSeekerId,
      userEmail: applicationData.jobSeekerEmail,
      title: `Statut de candidature - ${this.getStatusText(applicationData.newStatus)}`,
      message: message,
      type: 'APPLICATION_STATUS_CHANGE',
      relatedEntityId: applicationData.applicationId
    };

    return this.createNotification(notificationData);
  }

  createCustomNotification(notificationData: {
    userId: string;
    userEmail: string;
    title: string;
    message: string;
    type: string;
    relatedEntityId?: string;
  }): Observable<Notification> {
    return this.createNotification(notificationData);
  }

  // === MÉTHODES UTILITAIRES ===
  
  private getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending': 'En attente',
      'reviewed': 'Consultée',
      'accepted': 'Acceptée',
      'rejected': 'Refusée'
    };
    return statusMap[status] || status;
  }

  private clearNotifications(): void {
    this.notificationsSubject.next([]);
    this.unreadCountSubject.next(0);
  }

  // Rafraîchir toutes les données
  refreshAllData(userId: string): void {
    this.loadUserNotifications(userId);
    this.loadUnreadCount(userId);
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('❌ Erreur NotificationService:', error);
    
    let errorMessage = 'Une erreur est survenue';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      errorMessage = `Erreur ${error.status}: ${error.message}`;
    }
    
    return throwError(() => new Error(errorMessage));
  }
}