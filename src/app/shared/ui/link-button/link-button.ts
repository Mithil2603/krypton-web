import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type LinkButtonVariant = 'primary' | 'outline' | 'ghost';
export type LinkButtonSize = 'default' | 'sm';

@Component({
  selector: 'app-link-button',
  imports: [RouterLink],
  templateUrl: './link-button.html',
  styles: ':host { display: inline-block; }'
})
export class LinkButton {
  readonly routerLink = input<string | unknown[]>();
  readonly href = input<string>();
  readonly fragment = input<string>();
  readonly variant = input<LinkButtonVariant>('primary');
  readonly size = input<LinkButtonSize>('default');

  readonly classes = computed(() => {
    const classes = ['btn-pill'];
    if (this.variant() !== 'primary') {
      classes.push(this.variant());
    }
    if (this.size() === 'sm') {
      classes.push('sm');
    }
    return classes.join(' ');
  });
}
