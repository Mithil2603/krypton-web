import { Component, input } from '@angular/core';

export type BadgeVariant = 'neutral' | 'system' | 'mine';

@Component({
  selector: 'app-badge',
  templateUrl: './badge.html',
  styles: ':host { display: inline-block; }'
})
export class Badge {
  readonly variant = input<BadgeVariant>('neutral');
}
