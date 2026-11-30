import { Component, inject, Input, ViewEncapsulation } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-info-description',
  standalone: true,
  imports: [],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './info-description.component.html',
  styleUrl: './info-description.component.scss',
})
export class InfoDescriptionComponent {
  // Injects
  sanitizer = inject(DomSanitizer);
  // Inputs
  @Input() description: string;
  // Functions
  getDescriptionHTML(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.description);
  }
}
