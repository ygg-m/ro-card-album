import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoDropFromComponent } from './info-drop-from.component';

describe('InfoDropFromComponent', () => {
  let component: InfoDropFromComponent;
  let fixture: ComponentFixture<InfoDropFromComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoDropFromComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoDropFromComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
