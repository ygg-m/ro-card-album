import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-monster-info',
  standalone: true,
  template: `
    <div class="flex gap-2 w-fit h-fit items-center justify-center">
      <img
        [src]="data.sprite"
        alt="cards.card_selected.name"
        class="rounded-2xl h-fit w-fit"
      />
      <div>
        <div class="flex gap-2">
          <h4 class="text-xl font-bold">
            {{ data.name }}
          </h4>
          <h5
            class="text-slate-400 w-fit h-fit px-3 p-[1px] border text-xs mt-1 border-slate-400 rounded-full"
          >
            ID: {{ data.id }}
          </h5>
        </div>
        <p class="text-slate-400 italic">
          {{ data.dbname }}
        </p>
      </div>
    </div>
  `,
})
export class MonsterInfo {
  @Input() data;
}
