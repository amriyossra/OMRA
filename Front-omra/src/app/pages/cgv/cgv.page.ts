import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-cgv',
  templateUrl: './cgv.page.html',
  styleUrls: ['./cgv.page.scss'],
  standalone: false // Important: mettre à false
})
export class CgvPage implements OnInit {
  currentDate: Date = new Date();

  constructor() {}

  ngOnInit() {}
}