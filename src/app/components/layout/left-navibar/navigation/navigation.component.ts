import { Component, inject, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { IconComponent } from '../../../icon/icon.component';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './navigation.component.html',
  styleUrl: './navigation.component.scss',
})
export class NavigationComponent implements OnInit {
  navigation: string;

  router = inject(Router);

  ngOnInit(): void {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.navigation = event.url;
      }
    });
  }
}
