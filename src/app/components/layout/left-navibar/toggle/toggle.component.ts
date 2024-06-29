import { SettingsService } from '@/services/settings.service';
import { Component, inject, Input } from '@angular/core';

@Component({
  selector: 'app-toggle',
  standalone: true,
  imports: [],
  templateUrl: './toggle.component.html',
  styleUrl: './toggle.component.scss',
})
export class ToggleComponent {
  @Input() value: string;
  setting = inject(SettingsService);

  toggle() {
    this.setting.toggle(this.value);
    this.getValue();
  }

  getValue(): boolean {
    return this.setting.visibility[this.value];
  }
}
