import { Component, HostListener, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-about',
  templateUrl: './about.page.html',
  styleUrls: ['./about.page.scss'],
  standalone: false
})
export class AboutPage implements OnInit {
  isMobileMenuOpen: boolean = false;
  isScrolled: boolean = false;
  showBackToTop: boolean = false;
  activeFaq: number | null = null;

  // Données des services
  services = [
    {
      icon: 'airplane-outline',
      title: 'Réservation de vols',
      description: 'Nous gérons la réservation de vos vols au meilleur prix, avec les meilleures compagnies.',
      features: [
        'Vols directs ou avec escales',
        'Meilleurs tarifs garantis',
        'Modification gratuite jusqu\'à 30 jours avant',
        'Bagages inclus'
      ]
    },
    {
      icon: 'business-outline',
      title: 'Hébergement',
      description: 'Sélection d\'hôtels de qualité, proches des lieux saints, pour tous les budgets.',
      features: [
        'Hôtels classés de 3 à 5 étoiles',
        'Vue sur le Haram disponible',
        'Navettes gratuites incluses',
        'Petit-déjeuner inclus'
      ]
    },
    {
      icon: 'document-text-outline',
      title: 'Gestion des visas',
      description: 'Nous nous occupons de toutes les démarches administratives pour l\'obtention de votre visa.',
      features: [
        'Dossier simplifié',
        'Suivi en temps réel',
        'Délai de traitement réduit',
        'Assistance consulaire'
      ]
    },
    {
      icon: 'people-outline',
      title: 'Guides francophones',
      description: 'Des guides expérimentés et francophones pour vous accompagner dans tous vos rituels.',
      features: [
        'Guides certifiés',
        'Explications détaillées',
        'Accompagnement personnalisé',
        'Disponibles 24/7'
      ]
    },
    {
      icon: 'bus-outline',
      title: 'Transport sur place',
      description: 'Service de navette et transport privé entre les lieux saints et les hôtels.',
      features: [
        'Navettes régulières',
        'Véhicules climatisés',
        'Transport privé optionnel',
        'Chauffeurs expérimentés'
      ]
    },
    {
      icon: 'medical-outline',
      title: 'Assistance médicale',
      description: 'Couverture santé complète et assistance médicale 24h/24 pendant votre séjour.',
      features: [
        'Assurance voyage incluse',
        'Médecins francophones',
        'Cliniques partenaires',
        'Urgences 24/7'
      ]
    }
  ];

  includedServices = [
    {
      icon: 'shield-checkmark-outline',
      title: 'Assurance annulation',
      description: 'Remboursement intégral en cas d\'annulation pour raison médicale'
    },
    {
      icon: 'headset-outline',
      title: 'Support 24/7',
      description: 'Une équipe disponible à tout moment pour répondre à vos questions'
    },
    {
      icon: 'map-outline',
      title: 'Kit de bienvenue',
      description: 'Guide pratique, carte et informations utiles à votre arrivée'
    },
    {
      icon: 'water-outline',
      title: 'Eau ZamZam',
      description: 'Bouteilles d\'eau ZamZam offertes pendant votre séjour'
    }
  ];

  optionalServices = [
    {
      icon: 'camera-outline',
      title: 'Photographie professionnelle',
      description: 'Séance photo professionnelle dans les lieux saints',
      price: '150€'
    },
    {
      icon: 'restaurant-outline',
      title: 'Repas gastronomiques',
      description: 'Options de restauration haut de gamme',
      price: '30€/jour'
    },
    {
      icon: 'bed-outline',
      title: 'Surclassement chambre',
      description: 'Chambre individuelle ou suite vue Haram',
      price: '50€/nuit'
    },
    {
      icon: 'car-outline',
      title: 'Transport privé',
      description: 'Véhicule avec chauffeur personnel',
      price: '200€/jour'
    },
    {
      icon: 'book-outline',
      title: 'Cours de spiritualité',
      description: 'Sessions avec un érudit pendant le séjour',
      price: '100€'
    },
    {
      icon: 'gift-outline',
      title: 'Cadeaux souvenirs',
      description: 'Pack de cadeaux pour vos proches',
      price: '80€'
    }
  ];

  faqs = [
    {
      question: 'Quels sont les documents nécessaires pour la réservation ?',
      answer: 'Pour effectuer une réservation, vous aurez besoin de votre passeport valide (au moins 6 mois après la date de retour), d\'une photo d\'identité récente, et de vos informations personnelles. Notre équipe vous guidera pour les documents complémentaires selon votre pack.'
    },
    {
      question: 'Puis-je modifier ma réservation après confirmation ?',
      answer: 'Oui, vous pouvez modifier votre réservation jusqu\'à 30 jours avant le départ sans frais. Des frais de modification peuvent s\'appliquer dans les 30 derniers jours selon les conditions du pack choisi.'
    },
    {
      question: 'Les vols sont-ils inclus dans tous les packs ?',
      answer: 'Les vols ne sont pas inclus automatiquement dans tous les packs. Le pack Essentiel ne comprend pas les vols, tandis que les packs Confort et Premium incluent les vols au départ de Paris. Des options au départ d\'autres villes sont disponibles.'
    },
    {
      question: 'Proposez-vous des facilités de paiement ?',
      answer: 'Oui, nous proposons un paiement en plusieurs fois sans frais : 30% à la réservation, 30% à 60 jours du départ, et le solde 30 jours avant le départ. Des solutions de financement sont également disponibles.'
    },
    {
      question: 'Comment se passe l\'accompagnement sur place ?',
      answer: 'Un guide francophone vous accueillera à votre arrivée et sera disponible tout au long de votre séjour. Des réunions d\'information quotidiennes sont organisées pour vous expliquer les rituels et répondre à vos questions.'
    }
  ];

  constructor(
    private alertController: AlertController,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    // Gérer le fragment pour le scroll vers les services ou la FAQ
    this.route.fragment.subscribe(fragment => {
      if (fragment === 'services') {
        setTimeout(() => {
          const element = document.getElementById('services');
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 300);
      }
      else if (fragment === 'faq') {
        setTimeout(() => {
          const element = document.getElementById('faq');
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            // Optionnel: ouvrir la première FAQ
            this.activeFaq = 0;
          }
        }, 300);
      }
      // Gérer les questions spécifiques (ex: #faq-0, #faq-1, etc.)
      else if (fragment && fragment.startsWith('faq-')) {
        const index = parseInt(fragment.split('-')[1]);
        if (!isNaN(index) && index >= 0 && index < this.faqs.length) {
          setTimeout(() => {
            const element = document.getElementById(fragment);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth' });
              this.activeFaq = index;
            }
          }, 300);
        }
      }
    });
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
    this.showBackToTop = window.scrollY > 500;
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    if (this.isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
    document.body.style.overflow = 'auto';
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleFaq(index: number) {
    this.activeFaq = this.activeFaq === index ? null : index;
  }

  async showServiceDetails(service: any) {
    const alert = await this.alertController.create({
      header: service.title,
      message: service.description + '\n\n' + service.features.join('\n'),
      buttons: ['Fermer']
    });
    await alert.present();
  }

  async selectPack(packName: string) {
    const alert = await this.alertController.create({
      header: 'Pack ' + packName,
      message: 'Vous avez sélectionné le pack ' + packName + '. Un conseiller vous contactera sous 24h pour finaliser votre réservation.',
      buttons: ['OK']
    });
    await alert.present();
  }

  async addOption(option: any) {
    const alert = await this.alertController.create({
      header: 'Option ajoutée',
      message: option.title + ' a été ajouté à votre sélection.',
      buttons: ['OK']
    });
    await alert.present();
  }

  async requestCall() {
    const alert = await this.alertController.create({
      header: 'Demande d\'appel',
      message: 'Un conseiller vous contactera dans les plus brefs délais.',
      buttons: ['OK']
    });
    await alert.present();
  }
}