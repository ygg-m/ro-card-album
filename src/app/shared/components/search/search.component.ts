import { SettingsService } from '@/services/settings.service';
import { Albums } from '@/types/settings';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Input,
} from '@angular/core';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchComponent {
  @Input() albumKey!: keyof Albums;

  private settings = inject(SettingsService);

  searchQuery = computed(
    () => this.settings.albumConfig()[this.albumKey].searchQuery,
  );

  onInput(value: string): void {
    this.settings.updateSearchQuery(this.albumKey, value);
  }
}
