import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  standalone: false
})
export class FooterComponent {
  currentYear: number = new Date().getFullYear();
  
  // Liens sociaux
  socialLinks = {
    facebook: 'https://facebook.com/omratravel',
    instagram: 'https://instagram.com/omratravel',
    youtube: 'https://youtube.com/omratravel',
    twitter: 'https://twitter.com/omratravel'
  };
  
  // Informations de contact
  contactInfo = {
    email: 'contact@omratravel.com',
    phone: '+216 XX XXX XXX',
    address: 'Tunis, Tunisie'
  };
  
  constructor() {}
  
  /**
   * Ouvre un lien social dans un nouvel onglet
   */
  openSocialLink(url: string): void {
    window.open(url, '_blank');
  }
  
  /**
   * Animation pour le scroll vers le haut
   */
  scrollToTop(): void {
    window.scrollTo({ 
      top: 0, 
      behavior: 'smooth' 
    });
  }
  
  /**
   * Retourne l'année courante
   */
  getCurrentYear(): number {
    return new Date().getFullYear();
  }
    scrollToPacks() {
    const packsSection = document.querySelector('.packs-section');
    if (packsSection) {
      packsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}