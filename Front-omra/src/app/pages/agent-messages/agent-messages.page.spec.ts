import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AgentMessagesPage } from './agent-messages.page';

describe('AgentMessagesPage', () => {
  let component: AgentMessagesPage;
  let fixture: ComponentFixture<AgentMessagesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(AgentMessagesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
