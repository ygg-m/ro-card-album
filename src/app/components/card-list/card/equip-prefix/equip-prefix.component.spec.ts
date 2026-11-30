import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EquipPrefixComponent } from './equip-prefix.component';

describe('EquipPrefixComponent', () => {
  let component: EquipPrefixComponent;
  let fixture: ComponentFixture<EquipPrefixComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EquipPrefixComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EquipPrefixComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
