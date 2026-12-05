import {ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners} from '@angular/core';
import {provideRouter, withComponentInputBinding} from '@angular/router';
import {provideHttpClient, withInterceptors} from '@angular/common/http';
import {registerLocaleData} from '@angular/common';
import localeEs419 from '@angular/common/locales/es-419';
import {provideTranslateService} from '@ngx-translate/core';
import {provideTranslateHttpLoader} from '@ngx-translate/http-loader';
import {MatIconRegistry} from '@angular/material/icon';
import {routes} from './app.routes';
import {iamTokenInterceptor} from './iam/infrastructure/iam-token.interceptor';

// Month and day names of the Spanish dates (LocalizedDatePipe); English (en-US) is built in.
registerLocaleData(localeEs419);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // The JWT of the signed-in user goes as a Bearer token to the DoofPlus Platform.
    provideHttpClient(withInterceptors([iamTokenInterceptor])),
    provideTranslateService({
      loader: provideTranslateHttpLoader({prefix: './i18n/', suffix: '.json'}),
      fallbackLang: 'en'
    }),
    // Material icons use the outlined style of the Figma mock-ups.
    provideAppInitializer(() => {
      inject(MatIconRegistry).setDefaultFontSetClass('material-icons-outlined');
    })
  ]
};
