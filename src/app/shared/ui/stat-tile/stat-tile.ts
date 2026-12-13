import { Component, input } from '@angular/core';

export type StatTileVariant = 'neutral' | 'accent' | 'secondary';

@Component({
  selector: 'app-stat-tile',
  templateUrl: './stat-tile.html',
  styles: ':host { display: block; }'
})
export class StatTile {
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  readonly variant = input<StatTileVariant>('neutral');
}
