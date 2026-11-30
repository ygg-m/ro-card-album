import { Component } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  template: `<nav>
    <section>
      <img src="../../../assets/icons/card_album.png" />
      <h1>RO Card Album</h1>
    </section>
  </nav> `,
  styles: [
    `
      nav {
        display: flex;
        align-items: center;
        justify-content: center;

        width: 100%;
      }
    `,
  ],
})
export class NavbarComponent {}
