import { TooltipDirective } from '@/directives/tooltip.directive';
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-info-suffix-prefix',
  standalone: true,
  imports: [TooltipDirective, CommonModule],
  templateUrl: './info-suffix-prefix.component.html',
  styleUrl: './info-suffix-prefix.component.scss',
})
export class InfoSuffixPrefixComponent implements OnInit {
  @Input() equip: string;
  @Input() suffix: string;
  @Input() prefix: string;

  ngOnInit(): void {
    console.log(this.equip);
    console.log(this.suffix);
    console.log(this.prefix);
  }
}
