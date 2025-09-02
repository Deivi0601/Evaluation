import { Component, input, output, signal, computed } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent {
  // Inputs
  isOpen = input<boolean>(false);
  title = input<string>('');
  size = input<'sm' | 'md' | 'lg' | 'xl' | 'full'>('md');
  showCloseButton = input<boolean>(true);
  showFooter = input<boolean>(false);
  closeOnOverlayClick = input<boolean>(true);

  // Outputs
  close = output<void>();

  // Computed
  sizeClass = computed(() => this.size());

  onClose(): void {
    this.close.emit();
  }

  onOverlayClick(): void {
    if (this.closeOnOverlayClick()) {
      this.onClose();
    }
  }
}
