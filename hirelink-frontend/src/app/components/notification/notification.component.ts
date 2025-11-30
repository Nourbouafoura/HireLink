import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { NotificationService, Notification } from '../../services/notification.service';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.css']
})
export class NotificationComponent implements OnInit, OnDestroy {
  @Input() userId: string = '';
  @Input() showUnreadOnly: boolean = false;
  @Input() maxNotifications: number = 10;
  @Output() notificationClick = new EventEmitter<any>();

  notifications: Notification[] = [];
  unreadCount: number = 0;
  isLoading: boolean = false;
  isOpen: boolean = false;
  errorMessage: string = '';

  private subscriptions: Subscription = new Subscription();

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // S'abonner aux notifications en temps réel
    this.subscriptions.add(
      this.notificationService.notifications$.subscribe(
        (notifications: Notification[]) => {
          this.notifications = this.limitNotifications(notifications);
        }
      )
    );

    this.subscriptions.add(
      this.notificationService.unreadCount$.subscribe(
        (count: number) => {
          this.unreadCount = count;
        }
      )
    );

    // Charger les données initiales
    if (this.userId) {
      this.loadInitialData();
    }

    // S'abonner aux changements d'utilisateur
    this.subscriptions.add(
      this.authService.currentUser$.subscribe((user: any) => {
        if (user && user.id) {
          this.userId = user.id;
          this.loadInitialData();
        } else {
          this.notifications = [];
          this.unreadCount = 0;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadInitialData(): void {
    if (!this.userId) {
      this.errorMessage = 'ID utilisateur manquant';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Utiliser les méthodes qui déclenchent le rechargement
    this.notificationService.getUserNotifications(this.userId).subscribe({
      next: () => {
        this.isLoading = false;
        console.log('✅ Notifications initiales chargées');
      },
      error: (error: any) => {
        console.error('❌ Erreur chargement initial:', error);
        this.errorMessage = 'Impossible de charger les notifications';
        this.isLoading = false;
      }
    });

    this.notificationService.getUnreadCountObservable(this.userId).subscribe({
      next: () => {
        console.log('✅ Compteur initial chargé');
      },
      error: (error: any) => {
        console.error('❌ Erreur compteur initial:', error);
      }
    });
  }

  private limitNotifications(notifications: Notification[]): Notification[] {
    if (this.showUnreadOnly) {
      notifications = notifications.filter(n => !n.read);
    }
    return notifications.slice(0, this.maxNotifications);
  }

  toggleNotifications(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen && this.userId) {
      // Rafraîchir les données quand on ouvre le panneau
      this.notificationService.refreshAllData(this.userId);
    }
  }

  markAsRead(notification: Notification): void {
    if (notification.read) return;

    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => {
        this.notificationClick.emit(notification);
      },
      error: (error: any) => {
        console.error('❌ Erreur marquer comme lu:', error);
      }
    });
  }

  markAllAsRead(): void {
    if (!this.userId || this.unreadCount === 0) return;

    this.notificationService.markAllAsRead(this.userId).subscribe({
      next: () => {
        console.log('✅ Toutes marquées comme lues');
      },
      error: (error: any) => {
        console.error('❌ Erreur marquer toutes comme lues:', error);
      }
    });
  }

  toggleUnreadOnly(): void {
    this.showUnreadOnly = !this.showUnreadOnly;
    // CORRECTION : Utiliser le getter public currentNotifications
    this.notifications = this.limitNotifications(this.notificationService.currentNotifications);
  }

  getNotificationIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'APPLICATION_SUBMITTED': '📄',
      'APPLICATION_STATUS_CHANGE': '🔄',
      'JOB_OFFER_NEW': '💼',
      'JOB_OFFER_UPDATE': '📢',
      'MESSAGE': '✉️',
      'SYSTEM': '🔔',
      'default': '🔔'
    };
    return icons[type] || icons['default'];
  }

  getNotificationClass(type: string): string {
    const classes: { [key: string]: string } = {
      'APPLICATION_SUBMITTED': 'notification-application',
      'APPLICATION_STATUS_CHANGE': 'notification-status',
      'JOB_OFFER_NEW': 'notification-job',
      'JOB_OFFER_UPDATE': 'notification-update',
      'MESSAGE': 'notification-message',
      'SYSTEM': 'notification-system'
    };
    return classes[type] || 'notification-default';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours} h`;
    if (diffDays < 7) return `Il y a ${diffDays} j`;
    
    return date.toLocaleDateString('fr-FR');
  }
}