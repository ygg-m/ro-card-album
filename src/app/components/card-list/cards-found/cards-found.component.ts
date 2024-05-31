import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-cards-found',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards-found.component.html',
})
export class CardsFoundComponent implements OnInit {
  ngOnInit(): void {
    console.log(this.album_show);
  }
  @Input() album_show: string[];
}
