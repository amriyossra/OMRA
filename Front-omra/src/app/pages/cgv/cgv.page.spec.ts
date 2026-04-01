import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CgvPage } from './cgv.page';

describe('CgvPage', () => {
  let component: CgvPage;
  let fixture: ComponentFixture<CgvPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CgvPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
