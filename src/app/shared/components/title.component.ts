import { Component } from '@angular/core';

@Component({
  selector: 'app-title',
  standalone: true,
  imports: [],
  template: `<section>
    <img src="../../../assets/icons/card_album.png" />
    <h1>RO Card Album</h1>
  </section> `,
  styles: [
    `
      section {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;

        width: 100%;

        --bg-opacity: filter: drop-shadow(var(--shadow));
      }

      h1 {
        font-size: 2rem;
        font-weight: 700;

        background: linear-gradient(180deg, #f9fafb 0%, #e5e7eb 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        text-fill-color: transparent;
      }
    `,
  ],
})
export class TitleComponent {}
