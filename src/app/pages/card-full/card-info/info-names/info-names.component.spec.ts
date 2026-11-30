import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoNamesComponent } from './info-names.component';

describe('InfoNamesComponent', () => {
  let component: InfoNamesComponent;
  let fixture: ComponentFixture<InfoNamesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoNamesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoNamesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
