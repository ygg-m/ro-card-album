import { ThemeService } from '@/services/theme.service';
import { Component, inject } from '@angular/core';
import { BtnComponent } from '../btn/btn.component';

@Component({
  selector: 'app-theme-selector',
  standalone: true,
  imports: [BtnComponent],
  templateUrl: './theme-selector.component.html',
})
export class ThemeSelectorComponent {
  theme = inject(ThemeService);
}
