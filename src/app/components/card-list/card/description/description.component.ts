import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-description',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './description.component.html',
  styleUrl: './description.component.scss',
})
export class DescriptionComponent implements OnInit {
  @Input() data: CardDataItem;

  private sanitizer = inject(DomSanitizer);

  safeDescription: SafeHtml;

  ngOnInit(): void {
    this.safeDescription = this.sanitizer.bypassSecurityTrustHtml(
      this.data.htmlDescription,
    );
  }
}
