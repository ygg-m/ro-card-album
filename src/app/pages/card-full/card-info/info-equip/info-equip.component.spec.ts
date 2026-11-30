import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoEquipComponent } from './info-equip.component';

describe('InfoEquipComponent', () => {
  let component: InfoEquipComponent;
  let fixture: ComponentFixture<InfoEquipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoEquipComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoEquipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
