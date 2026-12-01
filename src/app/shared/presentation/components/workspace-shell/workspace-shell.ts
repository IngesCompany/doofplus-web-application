import {Component, computed, inject} from '@angular/core';
import {ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {BreakpointObserver} from '@angular/cdk/layout';
import {toSignal} from '@angular/core/rxjs-interop';
import {firstValueFrom, map} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {MatSnackBar} from '@angular/material/snack-bar';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {MatSidenav, MatSidenavContainer, MatSidenavContent} from '@angular/material/sidenav';
import {MatToolbar} from '@angular/material/toolbar';
import {MatListItem, MatNavList} from '@angular/material/list';
import {MatIcon} from '@angular/material/icon';
import {MatIconButton} from '@angular/material/button';
import {MatDivider} from '@angular/material/divider';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {LanguageSwitcher} from '../language-switcher/language-switcher';
import {Footer} from '../footer/footer';
import {WorkspaceEnvironment, workspaceEnvironments} from '../../workspace-environments';
import {IamStore} from '../../../../iam/application/iam.store';
import {environment} from '../../../../../environments/environment';

/**
 * Frame of the signed-in pages: sidebar with the environment navigation, top bar and footer.
 */
@Component({
  selector: 'app-workspace-shell',
  imports: [Footer, 
    RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe,
    MatSidenavContainer, MatSidenav, MatSidenavContent, MatToolbar, MatNavList, MatListItem,
    MatIcon, MatIconButton, MatDivider, MatMenu, MatMenuItem, MatMenuTrigger,
    LanguageSwitcher
  ],
  templateUrl: './workspace-shell.html',
  styleUrl: './workspace-shell.css'
})
export class WorkspaceShell {
  protected readonly iamStore = inject(IamStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /**
   * Environment of the workspace, taken from the route data.
   */
  protected readonly environment = this.route.snapshot.data['environment'] as WorkspaceEnvironment;

  /**
   * Sidebar links of the environment.
   */
  protected readonly navigation = workspaceEnvironments[this.environment].navigation;

  /**
   * Collections searched from the top bar in this environment.
   */
  protected readonly searchTargets = workspaceEnvironments[this.environment].search;

  private readonly http = inject(HttpClient);
  private readonly snackBar = inject(MatSnackBar);
  private readonly translate = inject(TranslateService);

  /**
   * Whether the screen is narrow: the sidebar then opens over the content.
   */
  protected readonly isHandset = toSignal(
    inject(BreakpointObserver).observe('(max-width: 900px)').pipe(map(state => state.matches)),
    {initialValue: false}
  );

  /**
   * Signed-in user.
   */
  protected readonly user = this.iamStore.currentUser;

  /**
   * Today's date shown in the footer.
   */
  protected readonly today = computed(() => new Date().toISOString().slice(0, 10));

  /**
   * URL of the DoofPlus Landing Page.
   */
  protected readonly landingUrl = environment.landingPageUrl;

  /**
   * Closes the session.
   */
  protected signOut(): void {
    this.iamStore.signOut(this.router);
  }

  /**
   * Opens the record whose code matches the search exactly, looking in the collections of the environment in order.
   * When nothing matches, a message suggests the expected format.
   * @param input - Search field.
   */
  protected async search(input: HTMLInputElement): Promise<void> {
    const code = input.value.trim().toUpperCase();
    if (!code) return;
    for (const target of this.searchTargets) {
      // The Fake API filters by code; the DoofPlus Platform returns the whole collection, or one record when it filters
      // (production batches by number), so the exact code is matched here.
      const field = target.codeField ?? 'code';
      const answer = await firstValueFrom(this.http.get<Record<string, string>[] | Record<string, string>>(target.url, {params: {code}}))
        .catch(() => []);
      const records = Array.isArray(answer) ? answer : [answer];
      const found = records.find(record => record[field]?.toUpperCase() === code);
      if (found) {
        input.value = '';
        await this.router.navigateByUrl(target.route.replace('{code}', encodeURIComponent(found[field])));
        return;
      }
    }
    const example = workspaceEnvironments[this.environment].searchExample;
    this.snackBar.open(this.translate.instant('shell.search-empty', {code, example}),
      this.translate.instant('shell.close'), {duration: 6000});
  }
}
