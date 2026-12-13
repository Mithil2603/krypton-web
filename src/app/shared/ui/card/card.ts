import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: './card.html',
  styles: ':host { display: block; }'
})
export class Card {
  readonly title = input<string>();
  readonly subtitle = input<string>();
  readonly image = input<string>();

  /** Set when projecting custom media (e.g. app-exercise-demo) into the [card-media] slot
   *  instead of passing a static `image` URL - applies the same edge-to-edge top styling. */
  readonly hasMedia = input(false);
}
