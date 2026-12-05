import {Component, inject} from '@angular/core';
import {DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {TranslatePipe} from '@ngx-translate/core';
import {MatCard} from '@angular/material/card';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatTableModule} from '@angular/material/table';
import {PageHeader} from '../../../../shared/presentation/components/page-header/page-header';
import {ManufacturingStore} from '../../../application/manufacturing.store';
import {ProductionOrder} from '../../../domain/model/production-order.entity';
import {MatDialog} from '@angular/material/dialog';
import {RejectOrderDialog, RejectOrderDialogData} from '../../components/reject-order-dialog/reject-order-dialog';
import {LocalizedDatePipe} from '../../../../shared/presentation/pipes/localized-date-pipe';

/**
 * List of production orders with their product, batch, line and status.
 */
@Component({
  selector: 'app-order-list',
  imports: [LocalizedDatePipe, DecimalPipe, RouterLink, TranslatePipe, MatCard, MatButton, MatIcon, MatTableModule, PageHeader],
  templateUrl: './order-list.html'
})
export class OrderList {
  protected readonly store = inject(ManufacturingStore);
  private readonly dialog = inject(MatDialog);

  /**
   * Columns of the order table.
   */
  protected readonly columns = ['order', 'product', 'quantity', 'line', 'planned', 'status', 'actions'];

  /**
   * Color of an order status chip.
   * @param status - Order status.
   */
  protected toneOf(status: string): string {
    return status === 'on-hold' || status === 'rejected' ? 'chip-danger' : status === 'planned' ? 'chip-neutral' : 'chip-success';
  }

  /**
   * Opens the dialog that rejects a planned order with its reason.
   * @param order - The planned order.
   */
  protected openReject(order: ProductionOrder): void {
    this.dialog.open<RejectOrderDialog, RejectOrderDialogData, boolean>(RejectOrderDialog,
      {width: '520px', maxWidth: 'calc(100vw - 32px)', data: {orderId: order.id, code: order.code}});
  }
}
