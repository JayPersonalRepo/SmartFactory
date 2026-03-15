import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="header glass sticky-header">
      <div class="header-left">
        <button class="hamburger-btn" (click)="onToggleSidebar()" title="Toggle Sidebar">
          <svg class="icon-svg" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <div class="search-box">
          <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" placeholder="Search operations, assets, or records..." (keyup.enter)="onSearch($event)">
        </div>
      </div>

      <div class="header-right">
        <div class="action-group">
          <div class="dropdown-wrapper">
            <button class="header-btn" title="Notifications" (click)="toggleNotifications()">
              <svg class="icon-svg" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
              <span class="btn-badge" *ngIf="unreadCount > 0">{{ unreadCount }}</span>
            </button>
            <div class="dropdown-menu notifications" *ngIf="showNotifications">
              <div class="dropdown-header">
                <h3>Notifications</h3>
                <button class="btn-text" (click)="clearAll()">Clear All</button>
              </div>
              <div class="dropdown-body">
                <div class="notification-item" *ngFor="let note of notifications">
                   <div class="note-dot" [class.unread]="!note.read"></div>
                   <div class="note-content">
                     <p>{{ note.message }}</p>
                     <span>{{ note.time }}</span>
                   </div>
                </div>
              </div>
            </div>
          </div>

          <button class="header-btn" title="Settings" (click)="onSettings()">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          </button>
        </div>
        
        <div class="divider"></div>
        
        <div class="dropdown-wrapper">
          <div class="user-profile" (click)="toggleProfile()">
            <div class="user-info">
              <span class="user-name">Vaibhav P.</span>
              <span class="user-role">System Administrator</span>
            </div>
            <img src="https://ui-avatars.com/api/?name=Vaibhav&background=4f46e5&color=fff&bold=true" alt="User Profile">
          </div>
          <div class="dropdown-menu profile" *ngIf="showProfile">
            <div class="menu-item" (click)="onNavigate('profile')">
               <svg class="icon-svg" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
               <span>View Profile</span>
            </div>
            <div class="menu-item" (click)="onSettings()">
               <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
               <span>Account Settings</span>
            </div>
            <div class="dropdown-divider"></div>
            <div class="menu-item logout" (click)="onLogout()">
               <svg class="icon-svg" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
               <span>Sign Out</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header {
      height: var(--header-height);
      padding: 0 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .hamburger-btn {
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 8px;
      margin-right: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      transition: all 0.2s;

      &:hover {
        background: var(--primary-transparent);
        color: var(--primary);
      }

      .icon-svg {
        width: 24px;
        height: 24px;
        stroke: currentColor;
        stroke-width: 2;
        fill: none;
      }
    }
    
    .glass {
      background: var(--glass-bg);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
    }

    .header-left { flex: 1; max-width: 500px; display: flex; align-items: center; }

    .search-box {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 18px;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid var(--border-strong);
      flex: 1;
      
      .icon-svg { width: 18px; height: 18px; color: var(--text-muted); }
      
      input {
        background: none; border: none; outline: none; width: 100%;
        font-family: inherit; font-size: 14px; font-weight: 500; color: var(--text-main);
      }
    }

    .header-right { display: flex; align-items: center; gap: 24px; }
    .action-group { display: flex; gap: 8px; }
    
    .header-btn {
      width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--border-strong);
      background: #fff; color: var(--text-muted); display: flex; align-items: center;
      justify-content: center; cursor: pointer; transition: 0.2s; position: relative;
      
      &:hover {
        background: #f8fafc; color: var(--primary); border-color: var(--primary-light);
      }
      
      .btn-badge {
        position: absolute; top: -5px; right: -5px;
        background: var(--danger); color: #fff; font-size: 10px; font-weight: 700;
        min-width: 18px; height: 18px; border-radius: 50%; display: flex;
        align-items: center; justify-content: center; border: 2px solid #fff;
      }
      
      .icon-svg { width: 20px; height: 20px; }
    }

    .divider { width: 1px; height: 24px; background: var(--border-strong); }
    .dropdown-wrapper { position: relative; }

    .dropdown-menu {
      position: absolute; top: calc(100% + 12px); right: 0;
      background: #fff; border: 1px solid var(--border-strong);
      border-radius: 12px; box-shadow: var(--shadow-premium);
      min-width: 240px; padding: 8px; z-index: 200;
      animation: dropdown-fade 0.2s ease;
    }

    @keyframes dropdown-fade {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .dropdown-header {
      padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;
      h3 { font-size: 14px; font-weight: 800; color: var(--text-main); margin: 0; }
      .btn-text { background: none; border: none; color: var(--primary); font-size: 11px; font-weight: 700; cursor: pointer; }
    }

    .dropdown-body { max-height: 300px; overflow-y: auto; }
    .notification-item {
      padding: 12px 16px; display: flex; gap: 12px; border-radius: 8px; cursor: pointer;
      &:hover { background: #f8fafc; }
      .note-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--border); margin-top: 6px; &.unread { background: var(--primary); } }
      .note-content {
        p { margin: 0; font-size: 13px; font-weight: 500; color: var(--text-main); }
        span { font-size: 11px; color: var(--text-muted); }
      }
    }

    .menu-item {
      padding: 10px 12px; display: flex; align-items: center; gap: 12px; border-radius: 8px;
      cursor: pointer; color: var(--text-sidebar); font-size: 14px; font-weight: 600;
      &:hover { background: #f8fafc; color: var(--primary); }
      &.logout:hover { color: var(--danger); background: #fff1f2; }
      .icon-svg { width: 18px; height: 18px; color: var(--text-muted); fill: none; stroke: currentColor; stroke-width: 2; }
    }

    .dropdown-divider { height: 1px; background: var(--border-strong); margin: 8px 0; }

    .user-profile {
      display: flex; align-items: center; gap: 14px; cursor: pointer;
      .user-info {
        display: flex; flex-direction: column; align-items: flex-end;
        .user-name { font-size: 14px; font-weight: 700; color: var(--text-main); }
        .user-role { font-size: 11px; color: var(--text-muted); font-weight: 600; }
      }
      img { width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--border); }
    }
  `]
})
export class HeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  unreadCount = 2;
  showNotifications = false;
  showProfile = false;

  notifications = [
    { message: 'Machine M-1028 exceeded temperature threshold', time: '12 mins ago', read: false },
    { message: 'Production Batch #8829 is reaching completion', time: '45 mins ago', read: false },
    { message: 'Inventory Alert: Raw Material Aluminum T6 is low', time: '2 hrs ago', read: true },
    { message: 'Monthly efficiency report is ready for download', time: 'Yesterday', read: true }
  ];

  constructor(private authService: AuthService, private router: Router) { }

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    this.showProfile = false;
  }

  toggleProfile() {
    this.showProfile = !this.showProfile;
    this.showNotifications = false;
  }

  clearAll() {
    this.notifications = [];
    this.unreadCount = 0;
  }

  onSearch(event: any) {
    console.log('Searching for:', event.target.value);
  }

  onSettings() {
    this.router.navigate(['/settings']);
    this.showProfile = false;
  }

  onNavigate(dest: string) {
    this.router.navigate([`/${dest}`]);
    this.showProfile = false;
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.showProfile = false;
  }
}
