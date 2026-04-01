// src/app/components/chatbot/chatbot.module.ts

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ChatbotComponent } from './chatbot.component';

@NgModule({
  declarations: [ChatbotComponent],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule
  ],
  exports: [ChatbotComponent]
})
export class ChatbotModule { }