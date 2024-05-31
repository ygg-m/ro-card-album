import { SettingsService } from '@/services/settings.service';
import { Component, inject } from '@angular/core';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-toggles',
  standalone: true,
  imports: [MatSlideToggleModule],
  templateUrl: './toggles.component.html',
  styleUrl: './toggles.component.css',
})
export class TogglesComponent {
  setting = inject(SettingsService);
}
