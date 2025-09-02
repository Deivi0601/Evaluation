import { Component, input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
  // Signal inputs
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  type = input<'button' | 'submit' | 'reset'>('button');
  fullWidth = input<boolean>(false);

  // Computed classes
  buttonClasses = computed(() => {
    const classes = ['btn'];
    
    // Variant classes
    classes.push(`btn-${this.variant()}`);
    
    // Size classes
    classes.push(`btn-${this.size()}`);
    
    // State classes
    if (this.fullWidth()) {
      classes.push('btn-full-width');
    }
    
    if (this.loading()) {
      classes.push('btn-loading');
    }
    
    return classes.join(' ');
  });

  handleClick(event: Event) {
    if (this.disabled() || this.loading()) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
