import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { PolitiqueConfidentialitePage } from './politique-confidentialite.page';
import { SharedComponentsModule } from '../../components/shared-components.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: PolitiqueConfidentialitePage
      }
    ]),
    SharedComponentsModule // Importer le module partagé au lieu du composant directement
  ],
  declarations: [PolitiqueConfidentialitePage]
})
export class PolitiqueConfidentialitePageModule {}