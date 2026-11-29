import { Component, computed, input, output } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonType = 'button' | 'submit';

@Component({
  selector: 'app-button',
  templateUrl: './button.html',
  styles: ':host { display: block; }'
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly type = input<ButtonType>('button');
  readonly full = input(true);
  readonly disabled = input(false);

  readonly pressed = output<void>();

  readonly classes = computed(() => {
    const classes: string[] = [];
    if (this.variant() !== 'primary') {
      classes.push(this.variant());
    }
    if (this.full()) {
      classes.push('full');
    }
    return classes.join(' ');
  });

  onClick(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
