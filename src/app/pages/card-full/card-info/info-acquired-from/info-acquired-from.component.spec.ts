import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoAcquiredFromComponent } from './info-acquired-from.component';

describe('InfoAcquiredFromComponent', () => {
  let component: InfoAcquiredFromComponent;
  let fixture: ComponentFixture<InfoAcquiredFromComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoAcquiredFromComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoAcquiredFromComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
