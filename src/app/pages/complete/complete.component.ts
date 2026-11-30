// complete.component.ts (refactored)
import { CommonModule } from '@angular/common';
import { Component, signal, computed, inject } from '@angular/core';

import { DropdownMenuComponent } from '@/shared/components/dropdown-menu/dropdown-menu.component';
import { SearchComponent } from '@/shared/components/search/search.component';
import { CardAlbumComponent } from '@/shared/components/card-album/card-album.component';

import { SEARCH_INCLUDE_OPTIONS, SORT_OPTIONS } from '@/data/album-options';
import { SettingsService } from '@/services/settings.service';
import { searchInclude } from '@/types/settings';

@Component({
  selector: 'app-complete',
  standalone: true,
  imports: [
    CommonModule,
    DropdownMenuComponent,
    SearchComponent,
    CardAlbumComponent,
  ],
  templateUrl: './complete.component.html',
  styleUrls: ['./complete.component.scss'],
})
export class CompleteComponent {
  private settings = inject(SettingsService);

  // Dropdown option lists
  includeOptions = SEARCH_INCLUDE_OPTIONS;
  sortOptions = SORT_OPTIONS;

  // Signals holding the current selection
  selectedIncludes = signal<string[]>(
    this.settings.getSearchInclude('complete'),
  );
  selectedSort = signal<string>(this.settings.getCardListSort('complete'));

  // (Optional) Computed albums list if you need to reactively filter/sort
  albums = computed(() => {
    let list = this.settings.getAlbums('complete');
    // if (this.selectedIncludes().length) {
    //   list = list.filter((album) => this.selectedIncludes().includes(album.id));
    // }
    // apply sort if needed...
    return list;
  });

  /**
   * Fired when the user toggles include-filters.
   * @param ids Array of include-IDs selected
   */
  onIncludeChange(ids: string[]) {
    this.selectedIncludes.set(ids);
    this.settings.updateSearchInclude('complete', ids);
  }

  /**
   * Fired when the user picks a sort option.
   * @param selected Either a single string or an array of one string
   */
  onSortChange(selected: string[] | string) {
    const sortKey = Array.isArray(selected) ? selected[0] : selected;
    this.selectedSort.set(sortKey);
    this.settings.updateCardListSort('complete', sortKey);
  }
}
