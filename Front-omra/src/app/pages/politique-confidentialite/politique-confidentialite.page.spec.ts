import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PolitiqueConfidentialitePage } from './politique-confidentialite.page';

describe('PolitiqueConfidentialitePage', () => {
  let component: PolitiqueConfidentialitePage;
  let fixture: ComponentFixture<PolitiqueConfidentialitePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PolitiqueConfidentialitePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
