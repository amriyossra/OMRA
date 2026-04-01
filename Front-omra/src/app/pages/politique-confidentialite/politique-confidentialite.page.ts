import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-politique-confidentialite',
  templateUrl: './politique-confidentialite.page.html',
  styleUrls: ['./politique-confidentialite.page.scss'],
  standalone: false // Important: mettre à false
})
export class PolitiqueConfidentialitePage implements OnInit {
  currentDate: Date = new Date();

  constructor() {}

  ngOnInit() {}
}