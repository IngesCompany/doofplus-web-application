import {Component, computed, inject, signal} from '@angular/core';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {PageHeader} from '../../../../shared/presentation/components/page-header/page-header';
import {QualityStore} from '../../../application/quality.store';
import {ManufacturingStore} from '../../../../manufacturing/application/manufacturing.store';
import {MatCard} from '@angular/material/card';
import {MatButton} from '@angular/material/button';
import {MatTableModule} from '@angular/material/table';

/**
 * Number of months shown by the indicators, up to the current month.
 */
const PERIOD_MONTHS = 12;

/**
 * Month (yyyy-MM) that is a number of months before a date.
 * @param date - Reference date.
 * @param back - Months before it.
 */
const monthKey = (date: Date, back: number): string => {
  const month = new Date(date.getFullYear(), date.getMonth() - back, 1);
  return `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
};

/**
 * Quality indicators of the last 12 months: traceability completeness of the closed batches and deviations by root
 * cause and month.
 */
@Component({
  selector: 'app-quality-indicators',
  imports: [MatCard, MatButton, MatTableModule, TranslatePipe, PageHeader],
  templateUrl: './quality-indicators.html',
  styleUrl: './quality-indicators.css'
})
export class QualityIndicators {
  protected readonly store = inject(QualityStore);
  private readonly manufacturingStore = inject(ManufacturingStore);
  private readonly translate = inject(TranslateService);

  /**
   * Months of the period, oldest first: the last 12 months up to the current one.
   */
  protected readonly months = computed(() => {
    const today = new Date();
    return Array.from({length: PERIOD_MONTHS}, (_, index) => monthKey(today, PERIOD_MONTHS - 1 - index));
  });

  /**
   * Trend of the period.
   */
  private readonly trends = computed(() => {
    const months = new Set(this.months());
    return this.store.trends().filter(item => months.has(item.month));
  });

  /**
   * Batches whose production finished: released or with their release requested.
   */
  protected readonly closedBatches = computed(() =>
    this.manufacturingStore.batches().filter(batch => batch.status === 'released' || batch.status === 'release-requested').length);

  /**
   * Closed batches without missing records.
   */
  protected readonly completeBatches = computed(() => Math.max(this.closedBatches() - this.store.gaps().length, 0));

  /**
   * Share of closed batches with complete traceability, or null when no batch is closed yet.
   */
  protected readonly completeness = computed(() =>
    this.closedBatches() ? Math.round(this.completeBatches() * 100 / this.closedBatches()) : null);

  /**
   * Gap selected in the table: the first one until another is chosen.
   */
  private readonly chosenGap = signal<string | null>(null);
  protected readonly selectedGap = computed(() => this.chosenGap() ?? this.store.gaps()[0]?.batchCode ?? null);

  /**
   * Root causes of the trend.
   */
  protected readonly causes = computed(() => [...new Set(this.trends().map(item => item.rootCause))]);

  /**
   * Deviations of the period.
   */
  protected readonly closedDeviations = computed(() => this.trends().reduce((total, item) => total + item.count, 0));

  /**
   * Root causes repeated three or more times in the period.
   */
  protected readonly recurrent = computed(() => this.causes().filter(cause => this.totalOf(cause) >= 3));

  /**
   * Deviations of a root cause in a month.
   * @param cause - Root cause.
   * @param month - Month.
   */
  protected countOf(cause: string, month: string): number {
    return this.trends().find(item => item.rootCause === cause && item.month === month)?.count ?? 0;
  }

  /**
   * Deviations of a root cause in the quarter.
   * @param cause - Root cause.
   */
  protected totalOf(cause: string): number {
    return this.trends().filter(item => item.rootCause === cause).reduce((total, item) => total + item.count, 0);
  }

  /**
   * Most recent CAPA plan linked to the deviations of a root cause, if any.
   * @param cause - Root cause.
   */
  protected capaOf(cause: string): string {
    return this.store.deviations()
      .filter(deviation => deviation.rootCause === cause && deviation.capaCode)
      .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt))[0]?.capaCode ?? '';
  }

  /**
   * Short name of a month in the current language, for example «Jan 26».
   * @param month - Month as yyyy-MM.
   */
  protected monthLabel(month: string): string {
    const [year, number] = month.split('-').map(Number);
    const name = new Date(year, number - 1, 1).toLocaleString(this.translate.getCurrentLang() ?? 'en', {month: 'short'});
    return `${name.replace('.', '')} ${String(year).slice(2)}`;
  }

  /**
   * Chooses the gap shown in detail.
   * @param batchCode - Batch of the gap.
   */
  protected selectGap(batchCode: string): void {
    this.chosenGap.set(batchCode);
  }

  /**
   * Exports the indicators as CSV.
   */
  protected export(): void {
    const rows = ['root_cause,month,closed_deviations', ...this.trends().map(item => `"${item.rootCause}",${item.month},${item.count}`)];
    const url = URL.createObjectURL(new Blob([rows.join('\n')], {type: 'text/csv'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'quality-indicators.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
