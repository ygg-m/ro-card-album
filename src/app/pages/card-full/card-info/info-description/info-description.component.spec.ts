import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoDescriptionComponent } from './info-description.component';

describe('InfoDescriptionComponent', () => {
  let component: InfoDescriptionComponent;
  let fixture: ComponentFixture<InfoDescriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoDescriptionComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoDescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
