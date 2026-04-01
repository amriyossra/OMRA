import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { ReservationPage } from './reservation.page';
import { SharedComponentsModule } from '../../components/shared-components.module';

const routes: Routes = [
  {
    path: '',
    component: ReservationPage
  }
];

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    ReactiveFormsModule,
    SharedComponentsModule,
    RouterModule.forChild(routes)
  ],
  declarations: [ReservationPage]
})
export class ReservationPageModule {}