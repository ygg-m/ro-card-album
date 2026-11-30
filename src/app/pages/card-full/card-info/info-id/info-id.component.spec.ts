import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoIdComponent } from './info-id.component';

describe('InfoIdComponent', () => {
  let component: InfoIdComponent;
  let fixture: ComponentFixture<InfoIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoIdComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
