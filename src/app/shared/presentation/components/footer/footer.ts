import {Component} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';
import {environment} from '../../../../../environments/environment';
import {LanguageSwitcher} from '../language-switcher/language-switcher';

@Component({
  selector: 'app-footer',
  standalone: true,
  templateUrl: './footer.html',
  imports: [TranslatePipe, LanguageSwitcher],
  styleUrl: './footer.css'
})
/**
 * Shared footer of the public pages and of each environment. It is the footer of the DoofPlus Website: brand and
 * social media, product, company and contact links, the documentation of the RESTful API for developers and the
 * legal pages.
 */
export class Footer {
  /** URL of the DoofPlus Website, which hosts the sections and the legal pages. */
  protected readonly landingUrl = environment.landingPageUrl;

  /** Swagger UI of the RESTful API that this Web Application uses. */
  protected readonly apiDocsUrl = environment.platformProviderApiBaseUrl.replace(/\/api\/v\d+\/?$/, '') + '/swagger-ui/index.html';
}
