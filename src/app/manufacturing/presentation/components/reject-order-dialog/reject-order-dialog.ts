import {Component, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {TranslatePipe} from '@ngx-translate/core';
import {MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle} from '@angular/material/dialog';
import {MatButton} from '@angular/material/button';
import {MatError, MatFormField, MatHint, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {ManufacturingStore} from '../../../application/manufacturing.store';

/**
 * Order that the dialog rejects.
 */
export interface RejectOrderDialogData {
  orderId: number;
  code: string;
}

/**
 * Dialog that rejects a planned production order with its reason (US57). It cannot be confirmed without a reason, and
 * when the platform refuses the rejection (400, 404 or 409) it shows why and the order stays as it was.
 */
@Component({
  selector: 'app-reject-order-dialog',
  imports: [ReactiveFormsModule, TranslatePipe, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose,
    MatButton, MatFormField, MatLabel, MatError, MatHint, MatInput],
  templateUrl: './reject-order-dialog.html',
  styles: ['.full-width { display: block; width: 100%; margin-top: 8px; }']
})
export class RejectOrderDialog {
  private readonly store = inject(ManufacturingStore);
  private readonly dialogRef = inject(MatDialogRef<RejectOrderDialog, boolean>);
  protected readonly data = inject<RejectOrderDialogData>(MAT_DIALOG_DATA);

  /** Most characters of a reason, as the platform accepts it. */
  protected readonly maxLength = 500;

  /** Reason of the rejection. */
  protected readonly form = new FormGroup({
    reason: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(this.maxLength)]
    })
  });

  /** Field of the reason. */
  protected readonly reason = this.form.controls.reason;

  /** Whether the rejection is being sent. */
  protected readonly sending = signal(false);

  /** Why the platform refused the rejection, if it did. */
  protected readonly error = signal<string | null>(null);

  /**
   * Sends the rejection and closes the dialog when the platform accepts it.
   */
  protected reject(): void {
    if (this.reason.invalid || this.sending()) {
      this.reason.markAsTouched();
      return;
    }
    this.sending.set(true);
    this.error.set(null);
    this.store.rejectOrder(this.data.orderId, this.reason.value.trim()).subscribe({
      next: () => this.dialogRef.close(true),
      error: (message: string) => {
        this.error.set(message);
        this.sending.set(false);
      }
    });
  }
}
