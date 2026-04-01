// src/app/components/pack-details-modal/pack-details-modal.module.ts
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { PackDetailsModalComponent } from './pack-details-modal.component';

@NgModule({
  declarations: [PackDetailsModalComponent],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule
  ],
  exports: [PackDetailsModalComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class PackDetailsModalModule {}