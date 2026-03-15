import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AuthService, UserRole } from '../../core/services/auth.service';

interface Employee {
  id: string;
  name: string;
  role: 'Admin' | 'Manager' | 'Supervisor' | 'Operator' | 'Quality Inspector';
  shift: 'Morning' | 'Evening' | 'Night';
  status: 'Active' | 'On Leave' | 'Terminated';
  email: string;
  phone: string;
  joinDate: string;
}

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="employees-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Workforce Management</h1>
          <p>Human resource orchestration and industrial shift scheduling</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="onExport()">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Export Roster</span>
          </button>
          <button *ngIf="canAdd()" class="btn btn-primary" (click)="openEmployeeModal()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" y1="8" x2="19" y2="14"></line><line x1="16" y1="11" x2="22" y2="11"></line></svg>
            <span>Add Employee</span>
          </button>
        </div>
      </header>

      <!-- RBAC Showcase Banner -->
      <div class="rbac-banner animate-slide-up" [ngClass]="activeRole.toLowerCase().replace(' ', '-')">
        <div class="banner-icon">
          <svg viewBox="0 0 24 24" class="icon-svg"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        </div>
        <div class="banner-content">
          <h4>Active RBAC Context: {{ activeRole }}</h4>
          <p>{{ getRoleCapabilities() }}</p>
        </div>
        <div class="banner-tag">Live Showcase</div>
      </div>

      <!-- Search and Filters -->
      <section class="card filter-bar">
        <div class="search-box">
          <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search by name, role, or ID...">
        </div>
        <div class="filter-group">
          <select [(ngModel)]="roleFilter" (change)="applyFilters()" class="premium-select">
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="Supervisor">Supervisor</option>
            <option value="Operator">Operator</option>
            <option value="Quality Inspector">Quality Inspector</option>
          </select>
          <select [(ngModel)]="shiftFilter" (change)="applyFilters()" class="premium-select">
            <option value="All">All Shifts</option>
            <option value="Morning">Morning</option>
            <option value="Evening">Evening</option>
            <option value="Night">Night</option>
          </select>
        </div>
      </section>

      <!-- Employee Grid -->
      <div class="employee-grid">
        <div class="card employee-card" *ngFor="let emp of filteredEmployees">
          <div class="card-header">
            <div class="profile-main">
              <div class="avatar">{{ emp.name.charAt(0) }}</div>
              <div class="name-meta">
                <span class="emp-name">{{ emp.name }}</span>
                <span class="emp-id">EMP-{{ emp.id }}</span>
              </div>
            </div>
            <div class="status-pill" [ngClass]="emp.status.toLowerCase().replace(' ', '-')">
              {{ emp.status }}
            </div>
          </div>
          <div class="card-body">
            <div class="info-row">
              <span class="label">Role</span>
              <span class="val highlight">{{ emp.role }}</span>
            </div>
            <div class="info-row">
              <span class="label">Shift</span>
              <span class="val">{{ emp.shift }}</span>
            </div>
            <div class="info-divider"></div>
            <div class="contact-block">
              <div class="contact-item">
                <svg viewBox="0 0 24 24" class="icon-s"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                <span>{{ emp.email }}</span>
              </div>
              <div class="contact-item">
                <svg viewBox="0 0 24 24" class="icon-s"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                <span>{{ emp.phone }}</span>
              </div>
            </div>
          </div>
          <div class="card-footer" *ngIf="canEdit() || canDelete()">
             <button *ngIf="canEdit()" class="btn-action edit" (click)="editEmployee(emp)">Edit</button>
             <button *ngIf="canDelete()" class="btn-action delete" (click)="deleteEmployee(emp.id)">Terminate</button>
          </div>
        </div>
      </div>

      <!-- Employee Modal -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-content animate-slide-up" (click)="$event.stopPropagation()">
            <div class="modal-header">
                <h3>{{ isEditing ? 'Modify Personnel Record' : 'Register New Employee' }}</h3>
                <button class="btn-close" (click)="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <form class="emp-form">
                    <div class="field">
                        <label>Full Name</label>
                        <input type="text" [(ngModel)]="currentEmp.name" name="name" placeholder="E.g. Rajesh Kumar">
                    </div>
                    <div class="row-2">
                        <div class="field">
                            <label>Role</label>
                            <select [(ngModel)]="currentEmp.role" name="role">
                                <option value="Admin">Admin</option>
                                <option value="Manager">Manager</option>
                                <option value="Supervisor">Supervisor</option>
                                <option value="Operator">Operator</option>
                                <option value="Quality Inspector">Quality Inspector</option>
                            </select>
                        </div>
                        <div class="field">
                            <label>Shift</label>
                            <select [(ngModel)]="currentEmp.shift" name="shift">
                                <option value="Morning">Morning</option>
                                <option value="Evening">Evening</option>
                                <option value="Night">Night</option>
                            </select>
                        </div>
                    </div>
                    <div class="field">
                        <label>Primary Email</label>
                        <input type="email" [(ngModel)]="currentEmp.email" name="email" placeholder="email@factory.in">
                    </div>
                    <div class="field">
                        <label>Phone Number</label>
                        <input type="text" [(ngModel)]="currentEmp.phone" name="phone" placeholder="+91 98XXX XXXXX">
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" (click)="closeModal()">Discard</button>
                <button class="btn btn-primary" (click)="saveEmployee()">
                    {{ isEditing ? 'Update Record' : 'Initialize Profile' }}
                </button>
            </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .employees-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* RBAC Banner */
    .rbac-banner {
      display: flex; align-items: center; gap: 20px; padding: 16px 24px; border-radius: 12px; border: 1px solid var(--border); background: #f8fafc; position: relative; overflow: hidden;
      .banner-icon { width: 40px; height: 40px; border-radius: 10px; background: #fff; border: 1px solid var(--border); display: flex; align-items: center; justify-content: center; .icon-svg { width: 20px; color: var(--primary); } }
      .banner-content { flex: 1; h4 { font-size: 14px; font-weight: 800; color: var(--text-main); margin-bottom: 2px; } p { font-size: 12px; font-weight: 600; color: var(--text-muted); } }
      .banner-tag { font-size: 9px; font-weight: 800; text-transform: uppercase; background: var(--primary); color: #fff; padding: 2px 8px; border-radius: 4px; position: absolute; top: 12px; right: 12px; }
      
      &.admin { border-left: 4px solid #3b82f6; .banner-icon .icon-svg { color: #3b82f6; } }
      &.manager { border-left: 4px solid #10b981; .banner-icon .icon-svg { color: #10b981; } }
      &.supervisor { border-left: 4px solid #f59e0b; .banner-icon .icon-svg { color: #f59e0b; } }
      &.operator { border-left: 4px solid #6366f1; .banner-icon .icon-svg { color: #6366f1; } }
      &.quality-inspector { border-left: 4px solid #ec4899; .banner-icon .icon-svg { color: #ec4899; } }
    }

    /* Filters */
    .filter-bar {
      padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; gap: 24px;
    }
    .search-box {
        flex: 1; display: flex; align-items: center; gap: 12px; padding: 10px 16px; 
        background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 10px;
        input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14px; font-weight: 600; }
        .icon-svg { width: 16px; color: var(--text-muted); }
    }
    .filter-group { display: flex; gap: 12px; }
    .premium-select {
        padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border-strong);
        background: #fff; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
    }

    /* Grid */
    .employee-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px; }
    .employee-card {
        padding: 0; display: flex; flex-direction: column; overflow: hidden;
        .card-header {
            padding: 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-start;
            .profile-main {
                display: flex; gap: 16px; align-items: center;
                .avatar { width: 44px; height: 44px; border-radius: 12px; background: var(--primary-gradient); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 18px; }
                .name-meta { display: flex; flex-direction: column; .emp-name { font-size: 15px; font-weight: 800; color: var(--text-main); } .emp-id { font-size: 11px; font-weight: 700; color: var(--text-muted); font-family: 'JetBrains Mono'; } }
            }
            .status-pill {
                font-size: 9px; font-weight: 800; text-transform: uppercase; padding: 2px 8px; border-radius: 6px;
                &.active { background: #dcfce7; color: #15803d; }
                &.on-leave { background: #fef3c7; color: #b45309; }
                &.terminated { background: #fee2e2; color: #b91c1c; }
            }
        }
        .card-body {
            padding: 24px; display: flex; flex-direction: column; gap: 16px;
            .info-row { display: flex; justify-content: space-between; align-items: center; .label { font-size: 12px; font-weight: 600; color: var(--text-muted); } .val { font-size: 13px; font-weight: 800; color: var(--text-sidebar); } .highlight { color: var(--primary); } }
            .info-divider { height: 1px; background: #f1f5f9; }
            .contact-block {
                display: flex; flex-direction: column; gap: 8px;
                .contact-item { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 600; color: var(--text-muted); .icon-s { width: 14px; color: var(--primary); } }
            }
        }
        .card-footer {
            padding: 16px 24px; background: #fafbfc; border-top: 1px solid var(--border); display: flex; gap: 12px;
            .btn-action { flex: 1; padding: 8px; border-radius: 8px; border: 1px solid var(--border-strong); background: #fff; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; transition: 0.2s; }
            .edit:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-transparent); }
            .delete:hover { border-color: #ef4444; color: #ef4444; background: #fee2e2; }
        }
    }

    /* Modal */
    .modal-backdrop { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: #fff; border-radius: 16px; width: 100%; max-width: 500px; box-shadow: var(--shadow-premium); overflow: hidden; }
    .modal-header { padding: 24px 30px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; h3 { font-size: 18px; font-weight: 800; color: var(--text-main); } .btn-close { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--text-muted); } }
    .modal-body { padding: 30px; }
    .emp-form { display: flex; flex-direction: column; gap: 20px; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .field { display: flex; flex-direction: column; gap: 8px; label { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; } input, select { padding: 12px; border-radius: 10px; border: 1px solid var(--border-strong); font-family: inherit; font-size: 14px; font-weight: 600; outline: none; &:focus { border-color: var(--primary); } } }
    .modal-footer { padding: 20px 30px; border-top: 1px solid var(--border); background: #fafbfc; display: flex; justify-content: flex-end; gap: 12px; }
  `]
})
export class EmployeesComponent implements OnInit {
  activeRole: UserRole = 'Admin';

  constructor(private sanitizer: DomSanitizer, private authService: AuthService) { }

  employees: Employee[] = [
    { id: '101', name: 'Rajesh Kumar', role: 'Admin', shift: 'Morning', status: 'Active', email: 'rajesh.k@smartfactory.in', phone: '+91 98765 43210', joinDate: '2023-01-15' },
    { id: '102', name: 'Meena Sathe', role: 'Manager', shift: 'Morning', status: 'Active', email: 'meena.s@smartfactory.in', phone: '+91 98765 43211', joinDate: '2023-03-20' },
    { id: '103', name: 'Arjun Deshmukh', role: 'Supervisor', shift: 'Evening', status: 'Active', email: 'arjun.d@smartfactory.in', phone: '+91 98765 43212', joinDate: '2023-05-10' },
    { id: '104', name: 'Priya Patel', role: 'Quality Inspector', shift: 'Evening', status: 'Active', email: 'priya.p@smartfactory.in', phone: '+91 98765 43213', joinDate: '2023-06-15' },
    { id: '105', name: 'Sanjay Gupta', role: 'Operator', shift: 'Night', status: 'On Leave', email: 'sanjay.g@smartfactory.in', phone: '+91 98765 43214', joinDate: '2023-08-01' },
    { id: '106', name: 'Ananya Iyer', role: 'Operator', shift: 'Night', status: 'Active', email: 'ananya.i@smartfactory.in', phone: '+91 98765 43215', joinDate: '2023-10-12' }
  ];

  filteredEmployees: Employee[] = [];
  searchQuery: string = '';
  roleFilter: string = 'All';
  shiftFilter: string = 'All';
  showModal = false;
  isEditing = false;
  currentEmp: Employee = this.getEmptyEmployee();

  ngOnInit() {
    this.authService.currentRole$.subscribe((role: UserRole) => {
      this.activeRole = role;
    });
    this.applyFilters();
  }

  canAdd(): boolean {
    return ['Admin', 'Manager'].includes(this.activeRole);
  }

  canEdit(): boolean {
    return ['Admin', 'Manager', 'Supervisor'].includes(this.activeRole);
  }

  canDelete(): boolean {
    return this.activeRole === 'Admin';
  }

  getRoleCapabilities(): string {
    switch (this.activeRole) {
      case 'Admin': return 'Maximum Authority: Full write access to personnel registry and termination protocols.';
      case 'Manager': return 'Executive Access: Authorized to register new employees and modify existing records.';
      case 'Supervisor': return 'Operational Oversight: Authorized to modify existing shift and role data only.';
      case 'Operator': return 'Read-Only Access: Personnel registry visibility for coordination purposes.';
      case 'Quality Inspector': return 'Read-Only Access: Personnel directory access for audit trail validation.';
      default: return 'No operational privileges defined.';
    }
  }

  getEmptyEmployee(): Employee {
    return { id: '', name: '', role: 'Operator', shift: 'Morning', status: 'Active', email: '', phone: '', joinDate: new Date().toISOString().split('T')[0] };
  }

  applyFilters() {
    this.filteredEmployees = this.employees.filter(emp => {
      const matchesSearch = emp.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        emp.id.includes(this.searchQuery) ||
        emp.role.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesRole = this.roleFilter === 'All' || emp.role === this.roleFilter;
      const matchesShift = this.shiftFilter === 'All' || emp.shift === this.shiftFilter;
      return matchesSearch && matchesRole && matchesShift;
    });
  }

  openEmployeeModal() {
    this.isEditing = false;
    this.currentEmp = this.getEmptyEmployee();
    this.currentEmp.id = (Math.floor(Math.random() * 900) + 100).toString();
    this.showModal = true;
  }

  closeModal() { this.showModal = false; }

  editEmployee(emp: Employee) {
    this.isEditing = true;
    this.currentEmp = { ...emp };
    this.showModal = true;
  }

  saveEmployee() {
    if (this.isEditing) {
      const idx = this.employees.findIndex(e => e.id === this.currentEmp.id);
      if (idx !== -1) this.employees[idx] = { ...this.currentEmp };
    } else {
      this.employees.unshift({ ...this.currentEmp });
    }
    this.applyFilters();
    this.closeModal();
  }

  deleteEmployee(id: string) {
    if (confirm('Are you sure you want to terminate this employee record?')) {
      this.employees = this.employees.filter(e => e.id !== id);
      this.applyFilters();
    }
  }

  onExport() {
    alert('Generating Payroll & Shift Roster (PDF)... Readiness for HR Audit.');
  }
}
