import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SliderNavigationOpacityComponent } from './slider-navigation-opacity.component';

describe('SliderNavigationOpacityComponent', () => {
  let component: SliderNavigationOpacityComponent;
  let fixture: ComponentFixture<SliderNavigationOpacityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SliderNavigationOpacityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SliderNavigationOpacityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
