import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';

@Component({
  selector: 'app-radius',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './radius.component.html',
  styleUrl: './radius.component.scss',
})
export class RadiusComponent {
  @Input() imgUrl: string;
  @Input() iconName: string;
  @Input() label: string;
  @Input() themeName: string;
  @Input() value: string;
  @Input() disabled: boolean;

  theme = inject(ThemeService);
  setting = inject(SettingsService);

  toggle() {
    if (this.disabled) return;

    if (this.themeName) {
      this.theme.changeTheme(this.themeName);
    } else if (this.value) {
      this.setting.changeScale(this.value);
    }
  }
  toggleTheme(): void {
    this.theme.getThemeURL(this.themeName);
    this.theme.changeTheme(this.themeName);
  }

  getTheme(): boolean {
    return this.theme.theme() === this.themeName;
  }

  toggleValue() {
    this.setting.toggle(this.value);
  }

  getScale(): boolean {
    return this.setting.scale === this.value;
  }
}
