import {inject, Pipe, PipeTransform} from '@angular/core';
import {formatDate} from '@angular/common';
import {TranslateService} from '@ngx-translate/core';

/**
 * Formats a date in the active language of the application (EN / ES).
 * Templates use the English pattern, such as 'MMM dd, yyyy'; in Spanish the day goes before the month
 * ('dd MMM yyyy') and the month names are Spanish (02 ene 2027).
 * It is impure so the dates change as soon as the user switches the language.
 */
@Pipe({name: 'localizedDate', pure: false})
export class LocalizedDatePipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  /**
   * @param value - Date, ISO string or timestamp to format; empty values give null.
   * @param format - English date pattern of the template.
   * @param timezone - Optional time zone, such as 'UTC'.
   * @returns The formatted date in the active language.
   */
  transform(value: Date | string | number | null | undefined, format: string, timezone?: string): string | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const spanish = this.translate.getCurrentLang() === 'es';
    const pattern = spanish ? format.replace('MMM dd, yyyy', 'dd MMM yyyy').replace('MMM dd', 'dd MMM') : format;
    return formatDate(value, pattern, spanish ? 'es-419' : 'en-US', timezone);
  }
}
