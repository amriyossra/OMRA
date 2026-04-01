// src/app/components/pack-details-modal/pack-details-modal.component.ts
import { Component, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-pack-details-modal',
  templateUrl: './pack-details-modal.component.html',
  styleUrls: ['./pack-details-modal.component.scss'],
  standalone: false
})
export class PackDetailsModalComponent {
  @Input() pack: any;

  constructor(private modalCtrl: ModalController) {}

  dismiss(action?: string) {
    this.modalCtrl.dismiss({ action });
  }

  getServicesList(): string[] {
    if (!this.pack.services) return [];
    return this.pack.services.split('\n').filter((s: string) => s.trim());
  }

  getCategoryLabel(category: string): string {
    const labels: any = {
      'eco': '🌿 Économique',
      'confort': '⭐ Confort',
      'premium': '💎 Premium',
      'ramadan': '🌙 Ramadan'
    };
    return labels[category] || category;
  }

  getCategoryColor(category: string): string {
    const colors: any = {
      'eco': 'success',
      'confort': 'warning',
      'premium': 'danger',
      'ramadan': 'primary'
    };
    return colors[category] || 'medium';
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return 'N/A';
    }
  }
}