import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoSuffixPrefixComponent } from './info-suffix-prefix.component';

describe('InfoSuffixPrefixComponent', () => {
  let component: InfoSuffixPrefixComponent;
  let fixture: ComponentFixture<InfoSuffixPrefixComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoSuffixPrefixComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(InfoSuffixPrefixComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
