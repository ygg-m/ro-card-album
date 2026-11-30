import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoDateAddedComponent } from './info-date-added.component';

describe('InfoDateAddedComponent', () => {
  let component: InfoDateAddedComponent;
  let fixture: ComponentFixture<InfoDateAddedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoDateAddedComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoDateAddedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
