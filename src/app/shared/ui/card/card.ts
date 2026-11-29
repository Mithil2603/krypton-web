import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styles: ':host { display: block; }'
})
export class Card {
  readonly title = input<string>();
  readonly subtitle = input<string>();
}
