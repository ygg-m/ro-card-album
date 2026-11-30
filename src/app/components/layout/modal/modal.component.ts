import { SettingsService } from '@/services/settings.service';
import { Component, ElementRef, HostListener, inject } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss',
})
export class ModalComponent {
  setting = inject(SettingsService);
  elementRef = inject(ElementRef);

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      // this.setting.toggleToFalse('settings');
    }
  }
}
