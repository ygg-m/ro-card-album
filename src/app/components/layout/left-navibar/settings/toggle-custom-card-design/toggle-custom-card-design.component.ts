import { SettingsService } from '@/services/settings.service';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-toggle-custom-card-design',
  standalone: true,
  imports: [],
  templateUrl: './toggle-custom-card-design.component.html',
  styleUrl: './toggle-custom-card-design.component.scss',
})
export class ToggleCustomCardDesignComponent {
  settingsService = inject(SettingsService);

  toggleCustomCardDesign() {
    this.settingsService.toggle('customCardDesign');
  }
}
