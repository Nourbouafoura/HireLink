// jobseeker-dashboard.component.ts - VERSION CORRECTE ET OPTIMISÉE
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ProfileService } from '../../services/profile.service';
import { JobApplicationService, JobApplication } from '../../services/job-application.service';
import { JobOfferService } from '../../services/job-offer.service';
import { HttpErrorResponse } from '@angular/common/http';
import { NotificationService } from '../../services/notification.service';

interface JobOffer {
  id: string;
  title: string;
  description: string;
  skills: string[];
  location: string;
  salary: number;
  active: boolean;
  employerId: string;
  employerName?: string;
  applicationCount?: number;
  createdAt?: string;
}

@Component({
  selector: 'app-jobseeker-dashboard',
  templateUrl: './jobseeker-dashboard.component.html',
  styleUrls: ['./jobseeker-dashboard.component.css']
})
export class JobseekerDashboardComponent implements OnInit {
  // Navigation et états
  activeTab: string = 'search-jobs';
  currentUser: any = null;
  today: Date = new Date();

  // Gestion des offres
  jobOffers: JobOffer[] = [];
  filteredJobOffers: JobOffer[] = [];
  selectedOffer: JobOffer | null = null;
  
  // Filtres de recherche
  searchTerm: string = '';
  locationFilter: string = '';
  skillFilter: string = '';
  showActiveOnly: boolean = true;
  
  // Candidatures
  jobApplications: JobApplication[] = [];
  appliedJobs: string[] = [];
  
  // Sauvegardes
  savedJobs: string[] = [];
  newImagePreview: string | null = null;
  selectedProfileImage: File | null = null;
  
  // Profil
  isEditingProfile: boolean = false;
  jobSeekerProfile: any = {
    skills: [],
    cvUrl: '',
    experience: ''
  };
  newSkill: string = '';
  isLoading: boolean = false;

  // === NOUVELLES PROPRIÉTÉS POUR LES NOTIFICATIONS ===
  notifications: any[] = [];
  unreadCount: number = 0;

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private profileService: ProfileService,
    private jobApplicationService: JobApplicationService,
    private jobOfferService: JobOfferService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    console.log('👤 JobSeeker - Current User:', this.currentUser);
    
    // Charger les notifications IMMÉDIATEMENT
    this.loadNotifications();

    // Vérifier si on a les données de profil
    if (this.currentUser && !this.currentUser.jobSeekerProfile) {
      console.log('⚠️ Profil jobseeker manquant, chargement...');
      this.loadUserProfile();
    } else {
      this.initializeWithExistingData();
    }
  }

  // === INITIALISATION DES DONNÉES ===
  private initializeWithExistingData(): void {
    // Initialiser le profil avec les données de currentUser
    if (this.currentUser?.jobSeekerProfile) {
      this.jobSeekerProfile = { 
        skills: this.currentUser.jobSeekerProfile.skills || [],
        experience: this.currentUser.jobSeekerProfile.experience || '',
        cvUrl: this.currentUser.jobSeekerProfile.cvUrl || ''
      };
      console.log('✅ Profil initialisé depuis currentUser:', this.jobSeekerProfile);
    } else {
      // Si pas de profil, initialiser un profil vide
      this.jobSeekerProfile = { skills: [], cvUrl: '', experience: '' };
    }
    
    // Recharger les notifications après l'initialisation
    this.loadNotifications();
    
    // Charger les autres données
    this.loadAllJobOffers();
    this.loadJobApplications();
    this.loadSavedJobs();
  }

  // === MÉTHODE POUR CHARGER LES NOTIFICATIONS ===
  loadNotifications(): void {
    if (this.currentUser && this.currentUser.id) {
      console.log('📥 Chargement des notifications pour:', this.currentUser.id);
      
      this.notificationService.getUserNotifications(this.currentUser.id).subscribe({
        next: (notifications) => {
          console.log('✅ Notifications chargées:', notifications);
          this.notifications = notifications;
        },
        error: (error) => {
          console.error('❌ Erreur chargement notifications:', error);
        }
      });

     
    } else {
      console.warn('⚠️ Impossible de charger les notifications: ID utilisateur manquant');
    }
  }

  // === NAVIGATION ===
  setActiveTab(tab: string): void {
    this.activeTab = tab;
    if (tab === 'my-applications') {
      this.loadJobApplications();
      // Recharger les notifications quand on va sur les candidatures
      this.loadNotifications();
    } else if (tab === 'search-jobs') {
      this.loadAllJobOffers();
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  // === GESTION DES OFFRES ===
  loadAllJobOffers(): void {
    this.jobOfferService.getPublicOffers().subscribe({
      next: (offers: JobOffer[]) => {
        console.log('✅ Toutes les offres chargées:', offers);
        this.jobOffers = offers;
        this.loadApplicationCounts();
        this.applyAllFilters();
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des offres', error);
        this.jobOffers = [];
        this.filteredJobOffers = [];
      }
    });
  }

  loadApplicationCounts(): void {
    this.jobOffers.forEach(offer => {
      this.jobApplicationService.getApplicationCountForJob(offer.id).subscribe({
        next: (count) => {
          offer.applicationCount = count;
        },
        error: (error) => {
          console.error(`❌ Erreur compteur pour offre ${offer.id}`, error);
          offer.applicationCount = 0;
        }
      });
    });
  }

  onSearchChange(): void { 
    this.applyAllFilters(); 
  }

  onLocationChange(): void { 
    this.applyAllFilters(); 
  }

  onSkillChange(): void { 
    this.applyAllFilters(); 
  }

  toggleActiveFilter(): void { 
    this.applyAllFilters(); 
  }

  applyAllFilters(): void {
    this.filteredJobOffers = this.jobOffers.filter(offer => {
      const matchesStatus = !this.showActiveOnly || (this.showActiveOnly && offer.active === true);
      const matchesSearch = !this.searchTerm || 
        offer.title?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        offer.description?.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesLocation = !this.locationFilter ||
        offer.location?.toLowerCase().includes(this.locationFilter.toLowerCase());
      const matchesSkill = !this.skillFilter ||
        (offer.skills && offer.skills.some(skill => 
          skill.toLowerCase().includes(this.skillFilter.toLowerCase())
        ));

      return matchesStatus && matchesSearch && matchesLocation && matchesSkill;
    });
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.locationFilter = '';
    this.skillFilter = '';
    this.showActiveOnly = true;
    this.applyAllFilters();
  }

  // === GESTION DES CANDIDATURES ===
  loadJobApplications(): void {
    this.jobApplicationService.getJobSeekerApplications().subscribe({
      next: (applications) => {
        console.log('✅ Candidatures chargées:', applications);
        this.jobApplications = applications;
        this.appliedJobs = applications.map(app => app.jobOfferId);
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des candidatures', error);
        this.jobApplications = [];
        this.appliedJobs = [];
      }
    });
  }

  // === MÉTHODE APPLY CORRIGÉE ===
  applyToJob(jobId: string): void {
    console.log('🔍 applyToJob - Début pour job:', jobId);
    
    // Vérification étendue
    if (!this.authService.isAuthenticated()) {
      alert('❌ Vous devez être connecté pour postuler');
      this.router.navigate(['/login']);
      return;
    }

    const currentUser = this.authService.getUser();
    console.log('👤 Utilisateur actuel:', currentUser);

    if (!currentUser) {
      alert('❌ Erreur: Utilisateur non trouvé');
      return;
    }

    // Vérifier si déjà postulé
    if (this.isApplied(jobId)) {
      alert('⚠️ Vous avez déjà postulé à cette offre');
      return;
    }

    console.log('🔄 Lancement de la candidature...');

    this.jobApplicationService.applyToJob(jobId).subscribe({
      next: (response: any) => {
        console.log('✅ Candidature réussie:', response);
        alert('✅ Candidature envoyée avec succès !');
        
        // Mettre à jour l'interface
        this.loadJobApplications();
        this.appliedJobs.push(jobId);
        
        // Mettre à jour le compteur
        const offer = this.jobOffers.find(o => o.id === jobId);
        if (offer) {
          offer.applicationCount = (offer.applicationCount || 0) + 1;
        }
      },
      error: (error: any) => {
        console.error('❌ Erreur détaillée candidature:', error);
        
        let errorMessage = 'Erreur lors de la candidature';
        
        if (error.message) {
          errorMessage = error.message;
        }
        
        if (error.status === 409) {
          // Forcer le rechargement si conflit
          this.loadJobApplications();
        }
        
        alert(errorMessage);
      }
    });
  }

  isApplied(jobId: string): boolean {
    return this.appliedJobs.includes(jobId);
  }

  // === GESTION DES OFFRES SAUVEGARDÉES ===
  loadSavedJobs(): void {
    try {
      const userEmail = this.currentUser?.email;
      if (!userEmail) {
        console.log('⚠️ Email utilisateur non disponible, chargement des favoris reporté');
        return;
      }
      
      const allSavedJobs = JSON.parse(localStorage.getItem('allSavedJobs') || '{}');
      this.savedJobs = allSavedJobs[userEmail] || [];
      console.log('✅ Favoris chargés pour:', userEmail, this.savedJobs);
    } catch (error) {
      console.error('❌ Erreur chargement favoris:', error);
      this.savedJobs = [];
    }
  }

  saveJob(jobId: string): void {
    const userEmail = this.currentUser?.email;
    if (!userEmail) {
      alert('❌ Vous devez être connecté pour sauvegarder des offres');
      return;
    }

    const wasSaved = this.isSaved(jobId);
    
    if (!wasSaved) {
      this.savedJobs.push(jobId);
      alert('💾 Offre ajoutée aux favoris !');
    } else {
      this.savedJobs = this.savedJobs.filter(id => id !== jobId);
      alert('🗑️ Offre retirée des favoris !');
    }
    
    try {
      const allSavedJobs = JSON.parse(localStorage.getItem('allSavedJobs') || '{}');
      allSavedJobs[userEmail] = this.savedJobs;
      localStorage.setItem('allSavedJobs', JSON.stringify(allSavedJobs));
      console.log('💾 Favoris sauvegardés pour:', userEmail, this.savedJobs);
    } catch (error) {
      console.error('❌ Erreur sauvegarde favoris:', error);
    }
  }

  isSaved(jobId: string): boolean {
    return this.savedJobs.includes(jobId);
  }

  getSavedJobDetails(): JobOffer[] {
    return this.jobOffers.filter(offer => this.savedJobs.includes(offer.id));
  }

  // === GESTION DU PROFIL ===
  loadUserProfile(): void {
    if (this.currentUser && this.currentUser.email) {
      this.profileService.getUserProfileByEmail(this.currentUser.email).subscribe({
        next: (user) => {
          console.log('✅ Profil utilisateur chargé:', user);
          
          // Fusionner les données complètes
          const updatedUser = { 
            ...this.currentUser, 
            ...user,
            jobSeekerProfile: user.jobSeekerProfile || this.currentUser?.jobSeekerProfile,
            employerProfile: user.employerProfile || this.currentUser?.employerProfile
          };
          
          this.currentUser = updatedUser;
          
          // Mettre à jour le stockage local et AuthService
          this.authService.updateCurrentUser(this.currentUser);
          
          // Initialiser le profil jobseeker
          if (this.currentUser.jobSeekerProfile) {
            this.jobSeekerProfile = { ...this.currentUser.jobSeekerProfile };
            if (!this.jobSeekerProfile.skills) {
              this.jobSeekerProfile.skills = [];
            }
            console.log('✅ Profil jobseeker initialisé:', this.jobSeekerProfile);
          }
          
          // Charger les autres données
          this.initializeWithExistingData();
        },
        error: (error) => {
          console.error('❌ Erreur chargement profil utilisateur:', error);
          // Continuer avec les données de base
          this.initializeWithExistingData();
        }
      });
    } else {
      this.initializeWithExistingData();
    }
  }

  enableProfileEditing(): void { 
    this.isEditingProfile = true; 
  }

  cancelEdit(): void {
    this.isEditingProfile = false;
    // Recharger les données originales
    if (this.currentUser?.jobSeekerProfile) {
      this.jobSeekerProfile = { ...this.currentUser.jobSeekerProfile };
    }
    this.newImagePreview = null;
    this.selectedProfileImage = null;
  }

  addSkill(): void {
    if (this.newSkill.trim() && !this.jobSeekerProfile.skills.includes(this.newSkill.trim())) {
      this.jobSeekerProfile.skills.push(this.newSkill.trim());
      this.newSkill = '';
    }
  }

  removeSkill(index: number): void {
    this.jobSeekerProfile.skills.splice(index, 1);
  }

  downloadCV(): void {
    if (this.jobSeekerProfile.cvUrl) {
      window.open(this.jobSeekerProfile.cvUrl, '_blank');
    }
  }

  // === GESTION DES IMAGES ===
  onProfileImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('❌ Image trop volumineuse. Maximum 5MB.');
        return;
      }

      if (!file.type.match('image/jpeg') && !file.type.match('image/png') && !file.type.match('image/gif')) {
        alert('❌ Format non supporté. Utilisez JPEG, PNG ou GIF.');
        return;
      }

      this.selectedProfileImage = file;
      
      const reader = new FileReader();
      reader.onload = () => {
        this.newImagePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  removeProfileImage(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer votre photo de profil ?')) {
      this.updateProfileImage(null);
    }
  }

  cancelNewImage(): void {
    this.newImagePreview = null;
    this.selectedProfileImage = null;
  }

  updateProfileImage(imageData: string | null): void {
    if (!this.currentUser?.email) {
      alert('❌ User not connected');
      return;
    }

    this.profileService.updateProfileImage(this.currentUser.email, imageData).subscribe({
      next: (updatedUser) => {
        console.log('✅ Profile image updated:', updatedUser);
        this.currentUser = { ...this.currentUser, image: updatedUser.image };
        this.authService.updateCurrentUser(this.currentUser);
        this.newImagePreview = null;
        this.selectedProfileImage = null;
        alert('✅ Profile photo updated!');
      },
      error: (error) => {
        console.error('❌ Error updating image:', error);
        alert('❌ Error updating profile photo');
      }
    });
  }

  // === SAUVEGARDE DU PROFIL ===
  saveJobSeekerProfile(): void {
    if (this.currentUser && this.currentUser.email) {
      this.isLoading = true;

      // Préparer les données à sauvegarder
      const profileData = {
        skills: this.jobSeekerProfile.skills || [],
        experience: this.jobSeekerProfile.experience || '',
        cvUrl: this.jobSeekerProfile.cvUrl || ''
      };

      console.log('💾 Sauvegarde du profil:', profileData);

      // Sauvegarder l'image d'abord si une nouvelle a été sélectionnée
      if (this.selectedProfileImage && this.newImagePreview) {
        this.updateProfileImage(this.newImagePreview);
      }

      // Sauvegarder le profil
      this.profileService.updateJobSeekerProfileByEmail(this.currentUser.email, profileData).subscribe({
        next: (updatedUser) => {
          console.log('✅ Profil jobseeker mis à jour avec succès:', updatedUser);
          
          // Mettre à jour les données locales
          this.jobSeekerProfile = { ...profileData };
          
          // Mettre à jour l'utilisateur courant
          this.currentUser.jobSeekerProfile = this.jobSeekerProfile;
          this.currentUser = { ...this.currentUser, ...updatedUser };
          this.authService.updateCurrentUser(this.currentUser);
          
          this.isEditingProfile = false;
          this.isLoading = false;
          this.newImagePreview = null;
          this.selectedProfileImage = null;
          
          alert('✅ Profil candidat mis à jour avec succès !');
        },
        error: (error) => {
          console.error('❌ Erreur lors de la mise à jour du profil', error);
          this.isLoading = false;
          alert('❌ Erreur lors de la mise à jour du profil: ' + (error.error?.message || error.message));
        }
      });
    } else {
      alert('❌ Erreur: Utilisateur non connecté');
    }
  }

  // === GESTION DES DÉTAILS D'OFFRE ===
  viewOfferDetails(offer: JobOffer): void {
    this.selectedOffer = offer;
    this.activeTab = 'offer-details';
  }

  backToSearch(): void {
    this.activeTab = 'search-jobs';
    this.selectedOffer = null;
  }

  viewJobDetails(jobOfferId: string): void {
    const offer = this.jobOffers.find(o => o.id === jobOfferId);
    if (offer) {
      this.viewOfferDetails(offer);
    }
  }

  // === ANALYSE DE CORRESPONDANCE ===
  getMatchingSkillsCount(offer: JobOffer): number {
    if (!offer.skills || !this.jobSeekerProfile.skills) return 0;
    return offer.skills.filter(skill => 
      this.jobSeekerProfile.skills.includes(skill)
    ).length;
  }

  getMatchPercentage(offer: JobOffer): number {
    if (!offer.skills || offer.skills.length === 0) return 0;
    const matchCount = this.getMatchingSkillsCount(offer);
    return Math.round((matchCount / offer.skills.length) * 100);
  }

  isSkillMatching(skill: string, offer: JobOffer): boolean {
    if (!offer.skills) return false;
    return offer.skills.includes(skill);
  }

  // === EXTRACTION D'EMAIL ===
  extractEmailFromOfferDescription(offer: JobOffer): string | null {
    if (!offer?.description) {
      return null;
    }

    const emailRegex = /\b[A-Za-z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;
    const emails = offer.description.match(emailRegex);
    
    if (emails && emails.length > 0) {
      return emails[0];
    }
    
    return null;
  }

  // === CONTACT EMPLOYEUR ===
  contactEmployer(application: JobApplication): void {
    try {
      const offer = this.jobOffers.find(o => o.id === application.jobOfferId);
      
      if (!offer) {
        alert('❌ Impossible de trouver les informations de l\'offre.');
        return;
      }

      const employerEmail = this.extractEmailFromOfferDescription(offer);
      
      if (!employerEmail) {
        this.showEmployerEmailNotFoundAlert(offer);
        return;
      }

      const emailData = this.prepareFollowUpEmail(application, employerEmail);
      this.openEmailClient(emailData);
      
    } catch (error) {
      console.error('❌ Erreur lors de la préparation du contact:', error);
      alert('❌ Une erreur est survenue lors de la préparation du message.');
    }
  }

  contactEmployerAboutOffer(offer: JobOffer): void {
    try {
      const employerEmail = this.extractEmailFromOfferDescription(offer);
      
      if (!employerEmail) {
        this.showEmployerEmailNotFoundAlert(offer);
        return;
      }

      const emailData = this.prepareInquiryEmail(offer, employerEmail);
      this.openEmailClient(emailData);
      
    } catch (error) {
      console.error('❌ Erreur lors de la préparation du contact:', error);
      alert('❌ Une erreur est survenue lors de la préparation du message.');
    }
  }

  // === MÉTHODES PRIVÉES POUR LA GESTION DES EMAILS ===
  private prepareFollowUpEmail(application: JobApplication, employerEmail: string): any {
    const jobSeekerName = this.currentUser?.name || 'Candidat';
    const appliedDate = new Date(application.appliedAt).toLocaleDateString('fr-FR');
    
    return {
      to: employerEmail,
      subject: `Suivi de candidature - ${application.jobTitle}`,
      body: `Bonjour,

Je me permets de vous contacter concernant ma candidature pour le poste "${application.jobTitle}" que j'ai déposée le ${appliedDate}.

Je reste à votre disposition pour toute information complémentaire ou pour convenir d'un entretien.

Je vous remercie pour votre attention et reste dans l'attente de votre retour.

Cordialement,
${jobSeekerName}

---
Candidature déposée via HireLink`
    };
  }

  private prepareInquiryEmail(offer: JobOffer, employerEmail: string): any {
    const jobSeekerName = this.currentUser?.name || 'Candidat';
    
    return {
      to: employerEmail,
      subject: `Demande d'information - Offre: ${offer.title}`,
      body: `Bonjour,

Je me permets de vous contacter concernant votre offre "${offer.title}" publiée sur HireLink.

Votre annonce a retenu toute mon attention et je souhaiterais obtenir plus d'informations concernant :
- Les missions détaillées du poste
- Le profil recherché
- Les modalités de travail
- Le processus de recrutement

Je reste à votre disposition pour échanger plus en détail sur cette opportunité et vous présenter mon profil.

Dans l'attente de votre retour, je vous prie d'agréer mes salutations distinguées.

Cordialement,
${jobSeekerName}

---
Plateforme HireLink`
    };
  }

  private openEmailClient(emailData: any): void {
    const mailtoLink = `mailto:${emailData.to}?subject=${encodeURIComponent(emailData.subject)}&body=${encodeURIComponent(emailData.body)}`;
    window.open(mailtoLink, '_blank');
  }

  private showEmployerEmailNotFoundAlert(offer: JobOffer): void {
    const message = `❌ Impossible de trouver l'adresse email de l'employeur pour cette offre.

L'employeur n'a pas inclus d'adresse email dans la description de l'offre "${offer.title}".

Pour contacter cet employeur, vous pouvez :
• Vérifier si l'email est mentionné ailleurs dans l'offre
• Utiliser les autres moyens de contact fournis
• Postuler à l'offre et attendre leur retour

Si vous avez postulé, l'employeur vous contactera directement s'il est intéressé par votre profil.`;

    alert(message);
  }

  // === MÉTHODES UTILITAIRES ===
  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending': 'En attente',
      'reviewed': 'Consultée',
      'accepted': 'Acceptée',
      'rejected': 'Refusée'
    };
    return statusMap[status] || status;
  }

  getJobStatusBadge(offer: JobOffer): string {
    return offer.active ? 'Active' : 'Inactive';
  }

  getJobStatusClass(offer: JobOffer): string {
    return offer.active ? 'active' : 'inactive';
  }

  getTruncatedDescription(description: string): string {
    if (!description) return 'Aucune description disponible';
    return description.length > 120 ? description.substring(0, 120) + '...' : description;
  }

  // === TEST DE CONNEXION ===
  testGatewayConnection(): void {
    console.log('🔍 Test de connexion Gateway...');
    
    // Test 1: Accès direct au service principal (devrait échouer en prod)
    this.http.get('http://localhost:8080/api/job-offers/public').subscribe({
      next: (response) => console.log('✅ Service principal DIRECT accessible', response),
      error: (error) => console.log('❌ Service principal DIRECT inaccessible (normal)', error)
    });

    // Test 2: Accès via Gateway (devrait fonctionner)
    this.http.get('/api/job-offers/public').subscribe({
      next: (response) => console.log('✅ Gateway accessible', response),
      error: (error) => console.log('❌ Gateway inaccessible', error)
    });

    // Test 3: Vérification de l'URL complète utilisée
    const testUrl = '/api/job-applications/692b057424c951babc80ea18/apply';
    console.log('🌐 URL utilisée par Angular:', {
      urlRelative: testUrl,
      urlComplete: window.location.origin + testUrl,
      currentOrigin: window.location.origin
    });
  }

  // === GESTION DES NOTIFICATIONS ===
 onNotificationClick(notification: any): void {
    console.log('📨 Notification cliquée:', notification);
    
    // Actions selon le type de notification
    switch (notification.type) {
      case 'APPLICATION_STATUS_CHANGE':
        this.setActiveTab('my-applications');
        this.loadJobApplications(); // Forcer le rechargement
        break;
      
      case 'JOB_OFFER_NEW':
        this.setActiveTab('search-jobs');
        this.loadAllJobOffers(); // Forcer le rechargement
        break;
      
      case 'MESSAGE':
        this.showMessagePanel();
        break;
      
      default:
        break;
    }
  }
  private showMessagePanel(): void {
    // Implémenter l'ouverture du panneau de messages
    alert('Fonctionnalité messages à implémenter');
  }
}