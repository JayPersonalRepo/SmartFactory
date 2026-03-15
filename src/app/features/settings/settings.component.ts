import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
   selector: 'app-settings',
   standalone: true,
   imports: [CommonModule, FormsModule],
   template: `
    <div class="settings-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>System Configuration</h1>
          <p>Manage operational thresholds and administrative preferences</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" (click)="saveSettings()">Apply Global Changes</button>
        </div>
      </header>

      <div class="settings-grid">
        <!-- left Sidebar Nav -->
        <aside class="settings-nav">
          <button *ngFor="let s of sections" 
                  class="side-tab" 
                  [class.active]="activeSection === s"
                  (click)="activeSection = s">{{ s }}</button>
        </aside>

        <!-- Main Content -->
        <div class="settings-content">
          <div *ngIf="activeSection === 'Account'" class="card setting-card active-section">
            <h3>Identity Profile</h3>
            <div class="profile-meta">
               <img src="https://i.pravatar.cc/150?u=Rajesh" class="p-avatar">
               <button class="btn-secondary-link">Change Avatar</button>
            </div>
            <div class="form-grid">
               <div class="form-group">
                  <label>Full Name</label>
                  <input type="text" class="form-control" [(ngModel)]="user.name">
               </div>
               <div class="form-group">
                  <label>Industrial Designation</label>
                  <input type="text" class="form-control" [(ngModel)]="user.title">
               </div>
               <div class="form-group">
                  <label>Department</label>
                  <select class="form-control">
                     <option>Administration</option>
                     <option>Operations</option>
                     <option>Logistics</option>
                  </select>
               </div>
            </div>
          </div>

          <div *ngIf="activeSection === 'Factory Control'" class="card setting-card active-section">
            <h3>Operational Thresholds</h3>
            <div class="form-grid">
               <div class="form-group">
                  <label>Global OEE Target (%)</label>
                  <input type="number" class="form-control" placeholder="90">
               </div>
               <div class="form-group">
                  <label>Defect Rate Warning (%)</label>
                  <input type="number" class="form-control" placeholder="0.5">
               </div>
               <div class="form-group">
                  <label>Stock Replenishment (%)</label>
                  <input type="number" class="form-control" placeholder="20">
               </div>
            </div>
            <hr>
            <h3>Shift Management</h3>
            <div class="shift-grid">
               <div class="shift-item">
                  <span class="s-name">Morning Shift</span>
                  <span class="s-time">06:00 - 14:00</span>
               </div>
               <div class="shift-item">
                  <span class="s-name">Evening Shift</span>
                  <span class="s-time">14:00 - 22:00</span>
               </div>
               <div class="shift-item">
                  <span class="s-name">Night Shift</span>
                  <span class="s-time">22:00 - 06:00</span>
               </div>
            </div>
          </div>

          <div *ngIf="activeSection === 'Security'" class="card setting-card active-section">
            <h3>Security & Access</h3>
            <div class="toggle-group">
               <div class="toggle-item">
                  <div class="t-info">
                     <span class="t-title">Two-Factor Authentication</span>
                     <span class="t-desc">Biometric or OTP required for Admin actions</span>
                  </div>
                  <div class="toggle active"></div>
               </div>
               <div class="toggle-item">
                  <div class="t-info">
                     <span class="t-title">IP Restriction</span>
                     <span class="t-desc">Only allow factory intranet access</span>
                  </div>
                  <div class="toggle"></div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
   styles: [`
    .settings-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    .settings-grid { display: grid; grid-template-columns: 240px 1fr; gap: 40px; }

    .settings-nav {
       display: flex; flex-direction: column; gap: 6px;
       .side-tab {
          padding: 12px 20px; border: none; background: none; text-align: left; font-size: 14px; font-weight: 700; color: var(--text-muted); cursor: pointer; border-radius: 10px; transition: 0.2s;
          &:hover { background: #f1f5f9; color: var(--text-main); }
          &.active { background: var(--primary-transparent); color: var(--primary); }
       }
    }

    .setting-card {
       padding: 30px;
       h3 { font-size: 18px; font-weight: 800; color: var(--text-main); margin-bottom: 24px; }
       hr { border: none; border-top: 1px solid var(--border); margin: 30px 0; }
    }

    .profile-meta {
       display: flex; align-items: center; gap: 24px; margin-bottom: 30px;
       .p-avatar { width: 80px; height: 80px; border-radius: 50%; border: 4px solid var(--border); }
       .btn-secondary-link { border: none; background: none; color: var(--primary); font-weight: 700; font-size: 13px; cursor: pointer; &:hover { text-decoration: underline; } }
    }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; label { font-size: 13px; font-weight: 700; color: var(--text-main); } }
    .form-control { padding: 12px; border: 1.5px solid var(--border-strong); border-radius: 10px; font-size: 14px; font-weight: 600; outline: none; &:focus { border-color: var(--primary); box-shadow: 0 0 0 4px var(--primary-transparent); } }
    
    .shift-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .shift-item {
       padding: 20px; background: #fafbfc; border: 1px solid var(--border); border-radius: 12px; display: flex; flex-direction: column; gap: 8px;
       .s-name { font-size: 12px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }
       .s-time { font-size: 15px; font-weight: 700; color: var(--text-main); }
    }

    .toggle-group { display: flex; flex-direction: column; gap: 20px; }
    .toggle-item {
       display: flex; justify-content: space-between; align-items: center;
       .t-info { display: flex; flex-direction: column; gap: 4px; .t-title { font-size: 14px; font-weight: 700; color: var(--text-main); } .t-desc { font-size: 12px; font-weight: 600; color: var(--text-muted); } }
       .toggle { width: 44px; height: 22px; background: #e2e8f0; border-radius: 20px; cursor: pointer; position: relative; transition: 0.3s; &::after { content: ''; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; background: #fff; border-radius: 50%; transition: 0.3s; } &.active { background: var(--primary); &::after { left: 25px; } } }
    }
  `]
})
export class SettingsComponent implements OnInit {
   activeSection: string = 'Account';
   sections: string[] = ['Account', 'Factory Control', 'Security', 'Notifications', 'Audit Policy'];

   user = {
      name: 'Rajesh Kumar',
      title: 'Senior Operations Director'
   };

   ngOnInit() { }

   saveSettings() {
      alert('System Configuration updated successfully. Propagating changes to factory edge nodes...');
   }
}
