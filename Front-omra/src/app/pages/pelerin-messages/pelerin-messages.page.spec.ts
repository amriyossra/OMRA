import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PelerinMessagesPage } from './pelerin-messages.page';

describe('PelerinMessagesPage', () => {
  let component: PelerinMessagesPage;
  let fixture: ComponentFixture<PelerinMessagesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PelerinMessagesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
