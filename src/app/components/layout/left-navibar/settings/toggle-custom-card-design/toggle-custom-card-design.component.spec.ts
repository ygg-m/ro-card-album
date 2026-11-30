import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ToggleCustomCardDesignComponent } from './toggle-custom-card-design.component';

describe('ToggleCustomCardDesignComponent', () => {
  let component: ToggleCustomCardDesignComponent;
  let fixture: ComponentFixture<ToggleCustomCardDesignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleCustomCardDesignComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ToggleCustomCardDesignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
