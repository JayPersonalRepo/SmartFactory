import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar.component';
import { HeaderComponent } from './header/header.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, HeaderComponent],
  template: `
    <div class="app-container" [class.sidebar-hidden]="!isSidebarVisible">
      <app-sidebar class="app-sidebar"></app-sidebar>
      
      <main class="main-content">
        <app-header (toggleSidebar)="toggleSidebar()"></app-header>
        
        <div class="content-body">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      min-height: 100vh;
      width: 100vw;
    }

    .app-sidebar {
      width: var(--sidebar-width);
      flex-shrink: 0;
      position: fixed;
      left: 0;
      top: 0;
      height: 100vh;
      z-index: 1000; /* Sidebar stays on top of content but below modal (99999) */
      transition: transform 0.3s ease, opacity 0.3s ease;
    }

    .sidebar-hidden .app-sidebar {
      transform: translateX(-100%);
      opacity: 0;
    }

    .main-content {
      flex: 1;
      margin-left: var(--sidebar-width);
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--bg-main);
      transition: margin-left 0.3s ease;
      overflow: visible; /* CRITICAL: Allow children to escape */
    }

    .sidebar-hidden .main-content {
      margin-left: 0;
    }

    app-header {
      position: sticky;
      top: 0;
      z-index: 500; /* Above content, below modal */
    }

    .content-body {
      flex: 1;
      padding: 40px;
      overflow: visible;
      background: var(--bg-color);
    }

    @media (max-width: 1024px) {
      .app-sidebar {
        position: fixed;
        left: 0;
        top: 0;
        height: 100vh;
        z-index: 1000;
      }
      
      .sidebar-hidden .app-sidebar {
        margin-left: calc(-1 * var(--sidebar-width));
        opacity: 0;
      }
    }
  `]
})
export class LayoutComponent {
  isSidebarVisible = true;

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }
}
