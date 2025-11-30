// employer.component.ts - VERSION CORRIGÉE
import { Component, OnInit, Inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ProfileService } from '../../services/profile.service';
import { JobApplicationService } from '../../services/job-application.service';
import { JobOfferService } from '../../services/job-offer.service';
import { NotificationService } from 'src/app/services/notification.service';

// Interface locale pour JobApplication
interface JobApplication {
  id: string;
  jobOfferId: string;
  jobSeekerId: string;
  jobTitle: string;
  companyName: string;
  status: string;
  appliedAt: string;
  candidateName?: string;
  candidateEmail?: string;
  employerId?: string;
  employerEmail?: string;
}

@Component({
  selector: 'app-employer',
  templateUrl: './employer.component.html',
  styleUrls: ['./employer.component.css']
})
export class EmployerComponent implements OnInit {
  activeTab: string = 'my-jobs';
  jobOffers: any[] = [];
  newJobOffer: any = {
    title: '',
    description: '',
    skills: [],
    location: '',
    salary: 0
  };
  jobSearchTerm: string = '';
  skillInput: string = '';
  currentUser: any = null;
  notifications: any[] = [];
  unreadCount: number = 0;
  
  // Profil employeur
  isEditingProfile: boolean = false;
  employerProfile: any = {
    companyName: '',
    description: '',
    location: ''
  };
 
  // === PROPRIÉTÉS POUR LES CANDIDATURES ===
  jobApplications: JobApplication[] = [];
  selectedJobOffer: any = null;
  selectedOfferId: string = '';
  isViewingApplications: boolean = false;
  applicationsForSelectedJob: JobApplication[] = [];

  // Job seekers
  allJobSeekers: any[] = [];
  filteredJobSeekers: any[] = [];
  jobSeekerSearchTerm: string = '';
  selectedJobSeeker: any = null;
  isViewingJobSeekerProfile: boolean = false;
  filteredAllJobSeekers: any[] = [];
  allJobSeekersSearchTerm: string = '';
  selectedAllJobSeeker: any = null;
  isViewingAllJobSeekerProfile: boolean = false;
  
  // === NOUVELLES PROPRIÉTÉS POUR LA GESTION DES CANDIDATS ===
  allApplications: any[] = [];
  filteredApplications: any[] = [];
  applicantSearchTerm: string = '';

  // === NOUVELLES PROPRIÉTÉS POUR LES FONCTIONNALITÉS AVANCÉES ===
  isEditingOffer: boolean = false;
  editingOffer: any = null;
  editedJobOffer: any = {};
  selectedOfferForDetails: any = null;
  offerDetails: any = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private profileService: ProfileService,
    private notificationService: NotificationService,
    private jobApplicationService: JobApplicationService,
    private jobOfferService: JobOfferService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    console.log('👤 Employer - Current User:', this.currentUser);
    
    this.loadMyJobOffers();
    this.loadEmployerProfile();
    this.loadAllJobSeekers();
    this.loadEmployerApplications();
    this.loadNotifications();
  }

  // === CHARGEMENT DES OFFRES AVEC LE NOUVEAU SERVICE ===
  loadMyJobOffers(): void {
    this.jobOfferService.getMyOffers().subscribe({
      next: (offers: any[]) => {
        console.log('✅ Offres chargées:', offers);
        this.jobOffers = offers;
        
        // Charger les compteurs après le chargement des offres
        this.loadEmployerApplications();
      },
      error: (error: any) => {
        console.error('❌ Erreur lors du chargement des offres', error);
        if (error.status === 403 || error.status === 401) {
          this.loadPublicJobOffers();
        }
      }
    });
  }

  // === CHARGEMENT DES OFFRES PUBLIQUES (FALLBACK) ===
  loadPublicJobOffers(): void {
    this.jobOfferService.getPublicOffers().subscribe({
      next: (offers: any[]) => {
        console.log('📋 Offres publiques chargées:', offers);
        if (this.currentUser && this.currentUser.id) {
          this.jobOffers = offers.filter(offer => offer.employerId === this.currentUser.id);
        } else {
          this.jobOffers = [];
        }
      },
      error: (error: any) => {
        console.error('❌ Erreur lors du chargement des offres publiques', error);
        this.jobOffers = [];
      }
    });
  }

  // === CRÉATION D'OFFRE AVEC LE NOUVEAU SERVICE ===
  createJobOffer(): void {
    if (this.newJobOffer.title && this.newJobOffer.description) {
      this.jobOfferService.createJobOffer(this.newJobOffer).subscribe({
        next: (offer: any) => {
          console.log('✅ Offre créée:', offer);
          this.jobOffers.push(offer);
          this.resetNewJobForm();
          this.setActiveTab('my-jobs');
          alert('✅ Offre créée avec succès !');
        },
        error: (error: any) => {
          console.error('❌ Erreur lors de la création', error);
          alert('❌ Erreur lors de la création de l\'offre: ' + (error.error?.message || error.message));
        }
      });
    } else {
      alert('⚠️ Veuillez remplir le titre et la description');
    }
  }

  // === NOUVELLE MÉTHODE: ÉDITION D'OFFRE ===
  editJobOffer(offer: any): void {
    this.isEditingOffer = true;
    this.editingOffer = offer;
    this.editedJobOffer = { 
      ...offer,
      skills: [...offer.skills] // Copie du tableau de compétences
    };
    this.setActiveTab('edit-job');
  }

  // === NOUVELLE MÉTHODE: SAUVEGARDE DE L'ÉDITION ===
  saveEditedJobOffer(): void {
    if (this.editedJobOffer.title && this.editedJobOffer.description) {
      this.jobOfferService.updateOffer(this.editingOffer.id, this.editedJobOffer).subscribe({
        next: (updatedOffer: any) => {
          console.log('✅ Offre mise à jour:', updatedOffer);
          
          // Mettre à jour l'offre dans la liste
          const index = this.jobOffers.findIndex(o => o.id === this.editingOffer.id);
          if (index !== -1) {
            this.jobOffers[index] = updatedOffer;
          }
          
          this.cancelEdit();
          this.setActiveTab('my-jobs');
          alert('✅ Offre mise à jour avec succès !');
        },
        error: (error: any) => {
          console.error('❌ Erreur lors de la mise à jour', error);
          alert('❌ Erreur lors de la mise à jour de l\'offre: ' + (error.error?.message || error.message));
        }
      });
    } else {
      alert('⚠️ Veuillez remplir le titre et la description');
    }
  }

  // === NOUVELLE MÉTHODE: ANNULATION DE L'ÉDITION ===
  cancelEdit(): void {
    this.isEditingOffer = false;
    this.editingOffer = null;
    this.editedJobOffer = {};
  }

  // === NOUVELLE MÉTHODE: SUPPRESSION D'OFFRE ===
  deleteJobOffer(offerId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette offre ? Cette action est irréversible.')) {
      this.jobOfferService.deleteOffer(offerId).subscribe({
        next: () => {
          console.log('✅ Offre supprimée:', offerId);
          // Retirer l'offre de la liste
          this.jobOffers = this.jobOffers.filter(offer => offer.id !== offerId);
          alert('✅ Offre supprimée avec succès');
        },
        error: (error: any) => {
          console.error('❌ Erreur lors de la suppression', error);
          alert('❌ Erreur lors de la suppression: ' + (error.error?.message || error.message));
        }
      });
    }
  }

  // === MÉTHODE MODIFIÉE: DÉSACTIVATION D'OFFRE ===
  deactivateJobOffer(offerId: string): void {
    this.jobOfferService.deactivateOffer(offerId).subscribe({
      next: () => {
        console.log('✅ Offre désactivée:', offerId);
        const offer = this.jobOffers.find(o => o.id === offerId);
        if (offer) {
          offer.active = false;
        }
        alert('✅ Offre désactivée avec succès');
      },
      error: (error: any) => {
        console.error('❌ Erreur lors de la désactivation', error);
        alert('❌ Erreur lors de la désactivation: ' + (error.error?.message || error.message));
      }
    });
  }

  // === NOUVELLE MÉTHODE: ACTIVATION D'OFFRE ===
  activateJobOffer(offerId: string): void {
    this.jobOfferService.activateOffer(offerId).subscribe({
      next: () => {
        console.log('✅ Offre activée:', offerId);
        const offer = this.jobOffers.find(o => o.id === offerId);
        if (offer) {
          offer.active = true;
        }
        alert('✅ Offre activée avec succès');
      },
      error: (error: any) => {
        console.error('❌ Erreur lors de l\'activation', error);
        alert('❌ Erreur lors de l\'activation: ' + (error.error?.message || error.message));
      }
    });
  }

  // === NOUVELLE MÉTHODE: VOIR LES DÉTAILS D'UNE OFFRE ===
  viewOfferDetails(offer: any): void {
    this.selectedOfferForDetails = offer;
    this.jobOfferService.getOfferWithApplications(offer.id).subscribe({
      next: (detailedOffer: any) => {
        console.log('📋 Détails de l\'offre:', detailedOffer);
        this.offerDetails = detailedOffer;
        this.setActiveTab('offer-details');
      },
      error: (error: any) => {
        console.error('❌ Erreur lors du chargement des détails', error);
        // Fallback: utiliser l'offre de base
        this.offerDetails = offer;
        this.setActiveTab('offer-details');
      }
    });
  }

  // === NOUVELLE MÉTHODE: RETOUR DEPUIS LES DÉTAILS ===
  backFromOfferDetails(): void {
    this.selectedOfferForDetails = null;
    this.offerDetails = null;
    this.setActiveTab('my-jobs');
  }

  // === NOUVELLES MÉTHODES POUR LA GESTION DES COMPÉTENCES DANS L'ÉDITION ===
  addSkillToEditedOffer(): void {
    if (this.skillInput.trim()) {
      if (!this.editedJobOffer.skills) {
        this.editedJobOffer.skills = [];
      }
      this.editedJobOffer.skills.push(this.skillInput.trim());
      this.skillInput = '';
    }
  }

  removeSkillFromEditedOffer(index: number): void {
    this.editedJobOffer.skills.splice(index, 1);
  }

  // === CHARGEMENT DES CANDIDATURES EMPLOYEUR ===
  loadEmployerApplications(): void {
    this.jobApplicationService.getEmployerApplications().subscribe({
      next: (applications: any[]) => { // Utiliser any[] au lieu de JobApplication[]
        console.log('✅ Candidatures employeur chargées:', applications);
        this.jobApplications = applications;
        
        // Mettre à jour les compteurs sur les offres
        this.updateOfferApplicationCounts();
      },
      error: (error: any) => {
        console.error('❌ Erreur lors du chargement des candidatures', error);
        this.jobApplications = [];
      }
    });
  }

  // Mettre à jour les compteurs de candidatures sur les offres
  updateOfferApplicationCounts(): void {
    this.jobOffers.forEach(offer => {
      const applicationsForOffer = this.jobApplications.filter(app => app.jobOfferId === offer.id);
      offer.applicationCount = applicationsForOffer.length;
    });
  }

  // === VOIR LES CANDIDATURES POUR UNE OFFRE ===
  viewJobApplications(offer: any): void {
    this.selectedJobOffer = offer;
    this.selectedOfferId = offer.id;
    this.activeTab = 'applicants'; // Change directement vers l'onglet Applicants
    
    // Charger les candidatures pour cette offre
    this.loadApplicationsForOffer(offer.id);
  }

  backToOffersList(): void {
    this.selectedJobOffer = null;
    this.isViewingApplications = false;
    this.applicationsForSelectedJob = [];
  }

  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending': 'En attente',
      'reviewed': 'Consultée',
      'accepted': 'Acceptée',
      'rejected': 'Refusée'
    };
    return statusMap[status] || status;
  }

  getStatusClass(status: string): string {
    const statusClassMap: { [key: string]: string } = {
      'pending': 'pending',
      'reviewed': 'reviewed',
      'accepted': 'accepted',
      'rejected': 'rejected'
    };
    return statusClassMap[status] || 'pending';
  }

  // === MODIFIER LA MÉTHODE getTotalApplicants ===
  getTotalApplicants(): number {
    return this.jobApplications.length;
  }

  // === MÉTHODES POUR LES JOB SEEKERS ===
  filterJobSeekers(): void {
    if (!this.jobSeekerSearchTerm) {
      this.filteredJobSeekers = [...this.allJobSeekers];
      return;
    }

    const searchTerm = this.jobSeekerSearchTerm.toLowerCase();
    this.filteredJobSeekers = this.allJobSeekers.filter(seeker => {
      return (
        seeker.name?.toLowerCase().includes(searchTerm) ||
        seeker.email?.toLowerCase().includes(searchTerm) ||
        seeker.jobSeekerProfile?.skills?.some((skill: string) => 
          skill.toLowerCase().includes(searchTerm)
        ) ||
        seeker.jobSeekerProfile?.experience?.toLowerCase().includes(searchTerm)
      );
    });
  }

  viewJobSeekerProfile(jobSeeker: any): void {
    this.selectedJobSeeker = jobSeeker;
    this.isViewingJobSeekerProfile = true;
  }

  backToJobSeekersList(): void {
    this.selectedJobSeeker = null;
    this.isViewingJobSeekerProfile = false;
  }

  contactJobSeeker(jobSeeker: any): void {
    const email = jobSeeker.email;
    const subject = `Opportunité d'emploi - ${this.employerProfile.companyName || 'Notre entreprise'}`;
    const body = `Bonjour ${jobSeeker.name},\n\nNous avons consulté votre profil et souhaiterions échanger avec vous concernant des opportunités dans notre entreprise.\n\nCordialement,\n${this.currentUser?.name}\n${this.employerProfile.companyName || ''}`;
    
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  }

  getJobSeekerSkills(jobSeeker: any): string {
    if (!jobSeeker.jobSeekerProfile?.skills || jobSeeker.jobSeekerProfile.skills.length === 0) {
      return 'Aucune compétence renseignée';
    }
    return jobSeeker.jobSeekerProfile.skills.join(', ');
  }

  getJobSeekerExperience(jobSeeker: any): string {
    return jobSeeker.jobSeekerProfile?.experience || 'Non renseignée';
  }

  getJobSeekerCV(jobSeeker: any): string {
    return jobSeeker.jobSeekerProfile?.cvUrl || 'Non disponible';
  }

  // === MÉTHODE POUR TÉLÉCHARGER LE CV ===
  downloadCV(jobSeeker: any): void {
    const cvUrl = jobSeeker.jobSeekerProfile?.cvUrl;
    
    if (!cvUrl) {
      alert('CV non disponible');
      return;
    }

    console.log('📄 URL du CV:', cvUrl);

    // Si c'est une URL HTTP/HTTPS normale
    if (cvUrl.startsWith('http://') || cvUrl.startsWith('https://')) {
      window.open(cvUrl, '_blank');
      return;
    }

    // Si c'est un chemin local, créer un lien de téléchargement
    if (cvUrl.startsWith('file://') || cvUrl.includes('/') || cvUrl.includes('\\')) {
      this.createDownloadLink(cvUrl, jobSeeker.name || 'candidat');
      return;
    }

    alert('Format de CV non supporté');
  }

  // Créer un lien de téléchargement
  private createDownloadLink(filePath: string, candidateName: string): void {
    const fileName = this.extractFileName(filePath);
    this.createFallbackCV(candidateName, fileName);
  }

  private extractFileName(path: string): string {
    const parts = path.split(/[\\/]/);
    return parts[parts.length - 1] || 'CV.pdf';
  }

  private createFallbackCV(candidateName: string, originalFileName: string): void {
    const cvContent = `
      CV de ${candidateName}
      
      Le CV original est stocké localement et n'est pas accessible directement via le navigateur.
      
      Informations :
      - Candidat : ${candidateName}
      - Fichier : ${originalFileName}
      - Statut : Stocké localement
      
      Veuillez contacter le candidat directement pour obtenir son CV.
    `;

    const blob = new Blob([cvContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `Contact_${candidateName}_CV.txt`;
    document.body.appendChild(a);
    a.click();
    
    // Nettoyer
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }, 100);
  }

  // === PROFIL EMPLOYEUR ===
  loadEmployerProfile(): void {
    if (this.currentUser && this.currentUser.email) {
      console.log('📥 Chargement du profil employeur pour email:', this.currentUser.email);
      
      this.profileService.getUserProfileByEmail(this.currentUser.email).subscribe({
        next: (user: any) => {
          console.log('✅ Profil employeur chargé:', user);
          if (user && user.employerProfile) {
            this.employerProfile = { ...user.employerProfile };
          } else {
            this.employerProfile = {
              companyName: this.currentUser.name || 'Mon Entreprise',
              description: '',
              location: ''
            };
          }
        },
        error: (error: any) => {
          console.error('❌ Erreur lors du chargement du profil employeur', error);
        }
      });
    } else {
      console.error('❌ Impossible de charger le profil: email manquant');
    }
  }

  enableProfileEditing(): void {
    this.isEditingProfile = true;
  }

  saveEmployerProfile(): void {
    console.log('💾 Début de sauvegarde du profil employeur');
    console.log('👤 Current User:', this.currentUser);
    console.log('📝 Données à sauvegarder:', this.employerProfile);
    
    if (this.currentUser && this.currentUser.email) {
      console.log('🚀 Appel API avec email:', this.currentUser.email);
      
      this.profileService.updateEmployerProfileByEmail(this.currentUser.email, this.employerProfile).subscribe({
        next: (updatedUser: any) => {
          console.log('✅ Profil employeur mis à jour avec succès:', updatedUser);
          this.isEditingProfile = false;
          if (updatedUser && updatedUser.employerProfile) {
            this.employerProfile = { ...updatedUser.employerProfile };
          }
          alert('✅ Profil entreprise mis à jour avec succès !');
        },
        error: (error: any) => {
          console.error('❌ Erreur API complète:', error);
          console.error('📊 Status:', error.status);
          console.error('📝 Message:', error.message);
          console.error('🔧 Error body:', error.error);
          alert('❌ Erreur lors de la mise à jour du profil: ' + (error.error?.message || error.message || 'Erreur inconnue'));
        }
      });
    } else {
      console.error('❌ Email manquant dans currentUser');
      alert('❌ Erreur: Utilisateur non connecté');
    }
  }

  cancelProfileEdit(): void {
    this.isEditingProfile = false;
    this.loadEmployerProfile();
  }

  // === MÉTHODES UTILITAIRES ===
  addSkill(): void {
    if (this.skillInput.trim()) {
      if (!this.newJobOffer.skills) {
        this.newJobOffer.skills = [];
      }
      this.newJobOffer.skills.push(this.skillInput.trim());
      this.skillInput = '';
    }
  }

  removeSkill(index: number): void {
    this.newJobOffer.skills.splice(index, 1);
  }

  private resetNewJobForm(): void {
    this.newJobOffer = {
      title: '',
      description: '',
      skills: [],
      location: '',
      salary: 0
    };
    this.skillInput = '';
  }

  // === MÉTHODE SET ACTIVE TAB AMÉLIORÉE ===
  setActiveTab(tab: string): void {
    this.activeTab = tab;
    
    // Recharger les données quand on change d'onglet
    if (tab === 'my-jobs') {
      this.loadMyJobOffers();
    } else if (tab === 'applicants') {
      this.loadAllJobSeekers();
      this.loadEmployerApplications();
    } else if (tab === 'edit-job') {
      // Ne rien faire de spécial pour l'édition
    } else if (tab === 'offer-details') {
      // Ne rien faire de spécial pour les détails
    } else if (tab === 'notifications') {
      this.loadNotifications();
    }
  }

  get filteredJobOffers() {
    if (!this.jobSearchTerm) {
      return this.jobOffers;
    }
    return this.jobOffers.filter(offer => 
      offer.title?.toLowerCase().includes(this.jobSearchTerm.toLowerCase()) ||
      offer.description?.toLowerCase().includes(this.jobSearchTerm.toLowerCase()) ||
      offer.location?.toLowerCase().includes(this.jobSearchTerm.toLowerCase())
    );
  }

  getActiveOffers(): number {
    return this.jobOffers.filter(offer => offer.active).length;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  getTruncatedDescription(description: string | undefined): string {
    if (!description) return 'Aucune description disponible';
    
    const limit = 120;
    if (description.length <= limit) return description;
    
    return description.substring(0, limit) + '...';
  }

  // === MÉTHODES POUR GÉRER LES CANDIDATURES (NOUVELLES) ===
  selectOfferForApplicants(offer: any): void {
    this.selectedJobOffer = offer;
    this.selectedOfferId = offer.id;
    this.loadApplicationsForOffer(offer.id);
  }

  loadApplicationsForOffer(offerId: string): void {
    // Charger les candidatures pour cette offre
    this.jobApplicationService.getApplicationsForJob(offerId).subscribe({
      next: (applications: any[]) => {
        this.allApplications = applications;
        this.filteredApplications = applications;
        this.loadApplicantsProfiles(applications);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des candidatures', error);
        this.allApplications = [];
        this.filteredApplications = [];
      }
    });
  }

  loadApplicantsProfiles(applications: any[]): void {
    // Charger les profils des candidats
    applications.forEach(application => {
      this.profileService.getUserProfile(application.jobSeekerId).subscribe({
        next: (profile: any) => {
          // Stocker le profil pour un accès rapide
          application.jobSeekerProfile = profile;
        },
        error: (error: any) => {
          console.error('Erreur chargement profil candidat', error);
        }
      });
    });
  }

  getApplicantsForOffer(offerId: string): any[] {
    return this.allApplications.filter(app => app.jobOfferId === offerId);
  }

  getApplicantCount(offerId: string): number {
    const applicationsForOffer = this.jobApplications.filter(app => app.jobOfferId === offerId);
    return applicationsForOffer.length;
  }

  viewApplicantProfile(jobSeekerId: string): void {
    this.profileService.getUserProfile(jobSeekerId).subscribe({
      next: (profile: any) => {
        this.selectedJobSeeker = profile;
      },
      error: (error: any) => {
        console.error('Erreur chargement profil', error);
        alert('Erreur lors du chargement du profil');
      }
    });
  }

  backToApplicantsList(): void {
    this.selectedJobSeeker = null;
  }

  filterApplicants(): void {
    if (!this.applicantSearchTerm) {
      this.filteredApplications = this.allApplications;
      return;
    }

    const searchTerm = this.applicantSearchTerm.toLowerCase();
    this.filteredApplications = this.allApplications.filter(application => {
      const profile = application.jobSeekerProfile;
      if (!profile) return false;

      return (
        (profile.name && profile.name.toLowerCase().includes(searchTerm)) ||
        (profile.email && profile.email.toLowerCase().includes(searchTerm)) ||
        (profile.jobSeekerProfile?.skills && 
          profile.jobSeekerProfile.skills.some((skill: string) => 
            skill.toLowerCase().includes(searchTerm)
          )) ||
        (profile.jobSeekerProfile?.experience && 
          profile.jobSeekerProfile.experience.toLowerCase().includes(searchTerm))
      );
    });
  }

  getApplicantName(jobSeekerId: string): string {
    const application = this.allApplications.find(app => app.jobSeekerId === jobSeekerId);
    return application?.jobSeekerProfile?.name || 'Candidat';
  }

  getApplicantExperience(jobSeekerId: string): string {
    const application = this.allApplications.find(app => app.jobSeekerId === jobSeekerId);
    return application?.jobSeekerProfile?.jobSeekerProfile?.experience || 'Non spécifié';
  }

  getMatchingSkills(jobSeekerId: string, offerSkills: string[]): string[] {
    const application = this.allApplications.find(app => app.jobSeekerId === jobSeekerId);
    const candidateSkills = application?.jobSeekerProfile?.jobSeekerProfile?.skills || [];
    
    return candidateSkills.filter((skill: string) => 
      offerSkills.some(offerSkill => 
        offerSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(offerSkill.toLowerCase())
      )
    );
  }

  updateApplicationStatus(applicationId: string, event: any): void {
    const newStatus = event.target.value;
    
    this.jobApplicationService.updateApplicationStatus(applicationId, newStatus).subscribe({
      next: (updatedApp: any) => {
        const index = this.allApplications.findIndex(app => app.id === applicationId);
        if (index !== -1) {
          this.allApplications[index].status = newStatus;
        }
        alert('Statut mis à jour avec succès');
      },
      error: (error: any) => {
        console.error('Erreur mise à jour statut', error);
        alert('Erreur lors de la mise à jour du statut: ' + (error.message || 'Erreur inconnue'));
      }
    });
  }

  contactApplicant(jobSeekerId: string): void {
    const application = this.allApplications.find(app => app.jobSeekerId === jobSeekerId);
    const candidateName = this.getApplicantName(jobSeekerId);
    const subject = `Votre candidature - ${this.selectedJobOffer.title}`;
    const body = `Bonjour ${candidateName},\n\nNous vous remercions pour votre candidature...`;
    
    const mailtoLink = `mailto:${application?.jobSeekerProfile?.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  }

  // Méthodes pour le profil détaillé
  isSkillMatching(skill: string): boolean {
    if (!this.selectedJobOffer?.skills) return false;
    return this.selectedJobOffer.skills.some((offerSkill: string) => 
      offerSkill.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(offerSkill.toLowerCase())
    );
  }

  getMatchingSkillsCount(): number {
    if (!this.selectedJobSeeker?.jobSeekerProfile?.skills) return 0;
    return this.selectedJobSeeker.jobSeekerProfile.skills.filter((skill: string) => 
      this.isSkillMatching(skill)
    ).length;
  }

  getCandidateApplications(): any[] {
    if (!this.selectedJobSeeker) return [];
    return this.allApplications.filter(app => app.jobSeekerId === this.selectedJobSeeker.id);
  }

  getJobOfferTitle(jobOfferId: string): string {
    const offer = this.jobOffers.find(o => o.id === jobOfferId);
    return offer?.title || 'Offre inconnue';
  }
  
  // Méthode pour charger tous les job seekers
  loadAllJobSeekers(): void {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    this.http.get<any[]>('/api/users/job-seekers', { headers }).subscribe({
      next: (jobSeekers: any[]) => {
        console.log('✅ Tous les job seekers chargés:', jobSeekers);
        this.allJobSeekers = jobSeekers;
        this.filteredAllJobSeekers = [...jobSeekers];
      },
      error: (error: any) => {
        console.error('❌ Erreur lors du chargement des job seekers', error);
        this.allJobSeekers = [];
        this.filteredAllJobSeekers = [];
      }
    });
  }

  // Filtrer tous les job seekers
  filterAllJobSeekers(): void {
    if (!this.allJobSeekersSearchTerm) {
      this.filteredAllJobSeekers = [...this.allJobSeekers];
      return;
    }

    const searchTerm = this.allJobSeekersSearchTerm.toLowerCase();
    this.filteredAllJobSeekers = this.allJobSeekers.filter(seeker => {
      return (
        seeker.name?.toLowerCase().includes(searchTerm) ||
        seeker.email?.toLowerCase().includes(searchTerm) ||
        seeker.jobSeekerProfile?.skills?.some((skill: string) => 
          skill.toLowerCase().includes(searchTerm)
        ) ||
        seeker.jobSeekerProfile?.experience?.toLowerCase().includes(searchTerm) ||
        seeker.jobSeekerProfile?.education?.toLowerCase().includes(searchTerm)
      );
    });
  }

  // Voir le profil d'un job seeker (tous les job seekers)
  viewAllJobSeekerProfile(jobSeeker: any): void {
    this.selectedAllJobSeeker = jobSeeker;
    this.isViewingAllJobSeekerProfile = true;
  }

  // Retour à la liste de tous les job seekers
  backToAllJobSeekersList(): void {
    this.selectedAllJobSeeker = null;
    this.isViewingAllJobSeekerProfile = false;
  }

  // Contacter un job seeker (tous les job seekers)
  contactAllJobSeeker(jobSeeker: any): void {
    const email = jobSeeker.email;
    const subject = `Opportunité d'emploi - ${this.employerProfile.companyName || 'Notre entreprise'}`;
    const body = `Bonjour ${jobSeeker.name},\n\nNous avons consulté votre profil et souhaiterions échanger avec vous concernant des opportunités dans notre entreprise.\n\nCordialement,\n${this.currentUser?.name}\n${this.employerProfile.companyName || ''}`;
    
    const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  }

  // Obtenir les compétences d'un job seeker
  getAllJobSeekerSkills(jobSeeker: any): string {
    if (!jobSeeker.jobSeekerProfile?.skills || jobSeeker.jobSeekerProfile.skills.length === 0) {
      return 'Aucune compétence renseignée';
    }
    return jobSeeker.jobSeekerProfile.skills.join(', ');
  }

  // Obtenir l'expérience d'un job seeker
  getAllJobSeekerExperience(jobSeeker: any): string {
    return jobSeeker.jobSeekerProfile?.experience || 'Non renseignée';
  }

  // Obtenir l'éducation d'un job seeker
  getAllJobSeekerEducation(jobSeeker: any): string {
    return jobSeeker.jobSeekerProfile?.education || 'Non renseignée';
  }

  // Télécharger le CV d'un job seeker
  downloadAllJobSeekerCV(jobSeeker: any): void {
    const cvUrl = jobSeeker.jobSeekerProfile?.cvUrl;
    
    if (!cvUrl) {
      alert('CV non disponible');
      return;
    }

    console.log('📄 URL du CV:', cvUrl);

    if (cvUrl.startsWith('http://') || cvUrl.startsWith('https://')) {
      window.open(cvUrl, '_blank');
      return;
    }

    if (cvUrl.startsWith('file://') || cvUrl.includes('/') || cvUrl.includes('\\')) {
      this.createDownloadLink(cvUrl, jobSeeker.name || 'candidat');
      return;
    }

    alert('Format de CV non supporté');
  }

  // Calculer le pourcentage de correspondance des compétences avec une offre spécifique
  getSkillsMatchPercentage(jobSeeker: any, offerSkills: string[]): number {
    if (!offerSkills || offerSkills.length === 0) return 0;
    
    const jobSeekerSkills = jobSeeker.jobSeekerProfile?.skills || [];
    if (jobSeekerSkills.length === 0) return 0;

    const matchingSkills = jobSeekerSkills.filter((skill: string) =>
      offerSkills.some(offerSkill =>
        offerSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(offerSkill.toLowerCase())
      )
    );

    return Math.round((matchingSkills.length / offerSkills.length) * 100);
  }

  // Vérifier si une compétence correspond à une offre spécifique
  isSkillMatchingForAll(skill: string, offerSkills: string[]): boolean {
    if (!offerSkills) return false;
    return offerSkills.some(offerSkill =>
      offerSkill.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(offerSkill.toLowerCase())
    );
  }

  // Obtenir le nombre de compétences correspondantes
  getMatchingSkillsCountForAll(jobSeeker: any, offerSkills: string[]): number {
    if (!offerSkills || !jobSeeker.jobSeekerProfile?.skills) return 0;
    
    return jobSeeker.jobSeekerProfile.skills.filter((skill: string) =>
      this.isSkillMatchingForAll(skill, offerSkills)
    ).length;
  }

  // Dans la section "Tous les Job Seekers" - méthodes pour les images
  getJobSeekerImage(jobSeeker: any): string {
    // Priorité 1: Image du profil jobSeeker
    if (jobSeeker.jobSeekerProfile?.image) {
      return jobSeeker.jobSeekerProfile.image;
    }
    // Priorité 2: Image de l'utilisateur
    if (jobSeeker.image) {
      return jobSeeker.image;
    }
    // Priorité 3: Image par défaut
    return '';
  }

  getJobSeekerInitials(jobSeeker: any): string {
    const name = jobSeeker.name || 'Candidate';
    return name.charAt(0).toUpperCase();
  }

  hasJobSeekerImage(jobSeeker: any): boolean {
    return !!(jobSeeker.jobSeekerProfile?.image || jobSeeker.image);
  }

  // Méthode pour gérer les erreurs d'image
  handleImageError(event: any): void {
    const imgElement = event.target;
    const fallbackElement = imgElement.nextElementSibling;
    
    if (fallbackElement && fallbackElement.classList.contains('candidate-avatar-fallback')) {
      imgElement.style.display = 'none';
      fallbackElement.style.display = 'flex';
    }
  }

  // Méthode pour obtenir les compétences de l'offre sélectionnée
  getSelectedOfferSkills(): string[] {
    if (!this.selectedOfferId) return [];
    const offer = this.jobOffers.find(o => o.id === this.selectedOfferId);
    return offer?.skills || [];
  }

  // Méthode appelée quand une offre est sélectionnée pour le matching
  onOfferSelectionChange(): void {
    // Recalculer les pourcentages de matching
    this.filteredAllJobSeekers = [...this.filteredAllJobSeekers];
  }

  // Méthode utilitaire pour comparer la similarité des compétences
  private areSkillsSimilar(skill1: string, skill2: string): boolean {
    const commonWords = ['js', 'javascript', 'java', 'python', 'php', 'html', 'css', 'sql', 'nosql'];
    const skill1Words = skill1.split(/[\s\/\+]/);
    const skill2Words = skill2.split(/[\s\/\+]/);
    
    return skill1Words.some(word1 => 
      skill2Words.some(word2 => 
        word1 === word2 && commonWords.includes(word1)
      )
    );
  }

  getJobSeekerById(jobSeekerId: string): any {
    // Chercher d'abord dans allJobSeekers
    let jobSeeker = this.allJobSeekers.find(js => js.id === jobSeekerId);
    
    // Si pas trouvé, chercher dans les applications
    if (!jobSeeker) {
      const application = this.allApplications.find(app => app.jobSeekerId === jobSeekerId);
      if (application && application.jobSeekerProfile) {
        jobSeeker = application.jobSeekerProfile;
      }
    }
    
    return jobSeeker;
  }

  loadNotifications(): void {
    if (this.currentUser && this.currentUser.id) {
      this.notificationService.getUserNotifications(this.currentUser.id).subscribe({
        next: (notifications) => {
          this.notifications = notifications;
        },
        error: (error) => {
          console.error('Erreur chargement notifications', error);
        }
      });

    
    }
  }

  // Marquer comme lu
  markAsRead(notificationId: string): void {
    this.notificationService.markAsRead(notificationId).subscribe({
      next: () => {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
          notification.read = true;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
        }
      },
      error: (error) => {
        console.error('Erreur marquer comme lu', error);
      }
    });
  }

  // Marquer toutes comme lues
  markAllAsRead(): void {
    if (this.currentUser && this.currentUser.id) {
      this.notificationService.markAllAsRead(this.currentUser.id).subscribe({
        next: () => {
          this.notifications.forEach(notification => notification.read = true);
          this.unreadCount = 0;
        },
        error: (error) => {
          console.error('Erreur marquer toutes comme lues', error);
        }
      });
    }
  }

  // Gérer le clic sur une notification
  handleNotificationClick(notification: any): void {
    // Marquer comme lu si ce n'est pas déjà fait
    if (!notification.read) {
      this.markAsRead(notification.id);
    }

    // Actions selon le type de notification
    switch (notification.type) {
      case 'APPLICATION_SUBMITTED':
        // Rediriger vers les candidats
        this.setActiveTab('applicants');
        break;
      
      case 'APPLICATION_STATUS_CHANGE':
        // Pour les employeurs, rester sur la page actuelle
        break;
      
      default:
        // Action par défaut
        break;
    }
  }
  onNotificationClick(notification: any): void {
    console.log('📨 Notification employeur cliquée:', notification);
    
    switch (notification.type) {
      case 'APPLICATION_SUBMITTED':
        this.setActiveTab('applicants');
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