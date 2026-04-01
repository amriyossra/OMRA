import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { CgvPage } from './cgv.page';
import { SharedComponentsModule } from '../../components/shared-components.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild([
      {
        path: '',
        component: CgvPage
      }
    ]),
    SharedComponentsModule // Importer le module partagé au lieu du composant directement
  ],
  declarations: [CgvPage]
})
export class CgvPageModule {}