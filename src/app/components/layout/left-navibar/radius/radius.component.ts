import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-radius',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './radius.component.html',
  styleUrl: './radius.component.scss',
})
export class RadiusComponent implements OnInit, OnDestroy {
  @Input() imgUrl: string;
  @Input() iconName: string;
  @Input() label: string;
  @Input() themeName: string;
  @Input() value: string;
  @Input() disabled: boolean;

  upscale: { [key: string]: string };
  upscaleSubscription: Subscription;

  theme = inject(ThemeService);
  setting = inject(SettingsService);

  ngOnInit(): void {
    // Subscribe to the 'upscale' observable to detect changes
    this.upscaleSubscription = this.setting.upscale$.subscribe((newUpscale) => {
      this.setting.upscale = newUpscale;
    });
  }

  ngOnDestroy(): void {
    if (this.upscaleSubscription) {
      this.upscaleSubscription.unsubscribe();
    }
  }

  toggle() {
    if (this.disabled) return;

    if (this.themeName) {
      this.theme.changeTheme(this.themeName);
    } else if (this.value) {
      this.setting.updateUpscaleProperty('scale', this.value);
    }
  }

  toggleTheme(): void {
    this.theme.changeTheme(this.themeName);
  }

  getTheme(): boolean {
    return this.theme.theme() === this.themeName;
  }

  toggleValue() {
    this.setting.toggle(this.value);
  }

  getScale(): boolean {
    return this.setting.upscale['scale'] === this.value;
  }
}
