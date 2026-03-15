import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface WorkOrder {
  id: string;
  machine: string;
  operator: string;
  task: string;
  status: 'Pending' | 'Assigned' | 'In Progress' | 'Completed';
  progress: number;
  priority: 'High' | 'Medium' | 'Low';
}

@Component({
  selector: 'app-work-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="work-orders-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Work Order Management</h1>
          <p>Assign assets and monitor live production progress</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">
          <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 18px; height: 18px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span>New Work Order</span>
        </button>
      </header>

      <!-- Stats Overview -->
      <section class="overview-grid">
        <div class="card mini-card" *ngFor="let stat of stats">
          <div class="stat-icon" [ngStyle]="{'background': stat.color + '15', 'color': stat.color}" [innerHTML]="sanitize(stat.iconSvg)"></div>
          <div class="stat-body">
            <span class="stat-label">{{ stat.label }}</span>
            <span class="stat-value">{{ stat.value }}</span>
          </div>
        </div>
      </section>

      <!-- Table Section -->
      <div class="card table-container">
        <div class="table-header-row">
          <div class="search-box-white">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Filter work orders...">
          </div>
          <div class="table-actions">
            <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="select-white">
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div class="table-scroll">
          <table class="professional-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Asset / Machine</th>
                <th>Operator</th>
                <th>Task Description</th>
                <th>Status</th>
                <th>Completion</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let order of filteredOrders">
                <td class="col-id">WO-{{ order.id }}</td>
                <td class="col-machine">
                  <div class="asset-cell">
                    <span class="asset-name">{{ order.machine }}</span>
                    <span class="asset-sub">Zone A-12</span>
                  </div>
                </td>
                <td class="col-operator">
                  <div class="operator-cell">
                    <img [src]="'https://ui-avatars.com/api/?name=' + order.operator + '&background=f1f5f9&color=64748b&bold=true'" alt="Avatar">
                    <span>{{ order.operator }}</span>
                  </div>
                </td>
                <td class="col-task">{{ order.task }}</td>
                <td class="col-status">
                  <span class="status-pill" [ngClass]="order.status.toLowerCase().replace(' ', '-')">
                    <span class="dot"></span>
                    {{ order.status }}
                  </span>
                </td>
                <td class="col-progress">
                  <div class="progress-wrapper">
                    <div class="progress-bar-bg">
                      <div class="progress-bar-fill" [ngStyle]="{'width': order.progress + '%', 'background': getProgressColor(order.status)}"></div>
                    </div>
                    <span class="progress-text">{{ order.progress }}%</span>
                  </div>
                </td>
                <td class="col-actions">
                  <div class="action-buttons">
                    <button class="btn-icon" (click)="editOrder(order)" title="Edit">
                      <svg class="icon-svg" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="btn-icon delete" (click)="deleteOrder(order.id)" title="Delete">
                      <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal Layer -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-card animate-slide-up" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditing ? 'Update' : 'Initialize' }} Work Order</h3>
            <button class="btn-close" (click)="closeModal()">&times;</button>
          </div>
          <div class="modal-body">
            <form class="order-form">
              <div class="form-row">
                <div class="input-field">
                  <label>Assign Machine</label>
                  <select [(ngModel)]="currentOrder.machine" name="machine">
                    <option value="CNC Milling M2">CNC Milling M2</option>
                    <option value="Heavy Press P1">Heavy Press P1</option>
                    <option value="Laser Cutter L4">Laser Cutter L4</option>
                    <option value="Assembly Robot R1">Assembly Robot R1</option>
                  </select>
                </div>
                <div class="input-field">
                  <label>Assign Operator</label>
                  <select [(ngModel)]="currentOrder.operator" name="operator">
                    <option value="Vaibhav Singh">Vaibhav Singh</option>
                    <option value="Rahul Kumar">Rahul Kumar</option>
                    <option value="Priya Sharma">Priya Sharma</option>
                    <option value="Anita Desai">Anita Desai</option>
                  </select>
                </div>
              </div>
              <div class="input-field">
                <label>Task Description</label>
                <input type="text" [(ngModel)]="currentOrder.task" name="task" placeholder="Enter specific task details...">
              </div>
              <div class="form-row">
                <div class="input-field">
                  <label>Operational Status</label>
                  <select [(ngModel)]="currentOrder.status" name="status">
                    <option value="Pending">Pending</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div class="input-field">
                  <label>Completion %</label>
                  <input type="number" [(ngModel)]="currentOrder.progress" name="progress">
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeModal()">Discard</button>
            <button class="btn btn-primary" (click)="saveOrder()">
              {{ isEditing ? 'Save Changes' : 'Create Order' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .work-orders-container { display: flex; flex-direction: column; gap: 32px; }
    
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* Overview Stats */
    .overview-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 24px;
    }
    .mini-card {
      padding: 20px; display: flex; align-items: center; gap: 16px;
      .stat-icon {
        width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
        ::ng-deep svg { width: 20px; height: 20px; stroke-width: 2.2; }
      }
      .stat-label { font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.5px; }
      .stat-value { font-size: 20px; font-weight: 800; color: var(--text-main); display: block; }
    }

    /* Table Design */
    .table-container { padding: 0; }
    .table-header-row { padding: 20px 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border); }
    
    .search-box-white {
      display: flex; align-items: center; gap: 12px; padding: 10px 16px; background: #fafbfc; border-radius: 10px; border: 1px solid var(--border-strong);
      width: 400px;
      .icon-svg { width: 18px; height: 18px; color: var(--text-muted); }
      input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14px; font-weight: 500; }
    }

    .select-white { padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border-strong); background: #fff; font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; }

    .professional-table {
      width: 100%; border-collapse: collapse;
      th { padding: 16px 24px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); color: var(--text-muted); font-size: 11px; font-weight: 800; text-transform: uppercase; text-align: left; }
      td { padding: 18px 24px; border-bottom: 1px solid var(--border); font-size: 14px; color: var(--text-sidebar); }
      tr:last-child td { border-bottom: none; }
      tr:hover td { background: #fcfdfe; }

      .col-id { font-weight: 700; color: var(--primary); }
      .asset-cell { display: flex; flex-direction: column; gap: 2px; }
      .asset-name { font-weight: 700; color: var(--text-main); }
      .asset-sub { font-size: 11px; color: var(--text-muted); }

      .operator-cell {
        display: flex; align-items: center; gap: 10px;
        img { width: 32px; height: 32px; border-radius: 8px; background: #f1f5f9; }
        span { font-weight: 600; }
      }

      .status-pill {
        display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700;
        .dot { width: 6px; height: 6px; border-radius: 50%; }
        &.pending { background: #f1f5f9; color: #64748b; .dot { background: #94a3b8; } }
        &.assigned { background: #e0f2fe; color: #0369a1; .dot { background: #0ea5e9; } }
        &.in-progress { background: #e0e7ff; color: #4338ca; .dot { background: #6366f1; } }
        &.completed { background: #dcfce7; color: #15803d; .dot { background: #22c55e; } }
      }

      .progress-wrapper {
        display: flex; align-items: center; gap: 12px; width: 140px;
        .progress-bar-bg { flex: 1; height: 6px; background: #f1f5f9; border-radius: 10px; overflow: hidden; }
        .progress-bar-fill { height: 100%; border-radius: 10px; transition: width 0.6s ease; }
        .progress-text { font-size: 12px; font-weight: 700; color: var(--text-muted); min-width: 34px; }
      }

      .action-buttons { display: flex; gap: 6px; justify-content: flex-end; }
      .btn-icon {
        width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid var(--border-strong); border-radius: 8px; cursor: pointer; color: var(--text-muted);
        &:hover { color: var(--primary); border-color: var(--primary); }
        &.delete:hover { color: var(--danger); border-color: #fca5a5; }
        .icon-svg { width: 16px; height: 16px; }
      }
    }
  `]
})
export class WorkOrdersComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  orders: WorkOrder[] = [
    { id: '4021', machine: 'CNC Milling M2', operator: 'Vaibhav Singh', task: 'Front Case Production', status: 'In Progress', progress: 65, priority: 'High' },
    { id: '4022', machine: 'Heavy Press P1', operator: 'Rahul Kumar', task: 'Chassis Stamping', status: 'Assigned', progress: 0, priority: 'Medium' },
    { id: '4023', machine: 'Laser Cutter L4', operator: 'Priya Sharma', task: 'Bezel Precision Cut', status: 'Completed', progress: 100, priority: 'Low' },
    { id: '4024', machine: 'Assembly Robot R1', operator: 'Anita Desai', task: 'Final Module Assembly', status: 'Pending', progress: 0, priority: 'High' },
    { id: '4025', machine: 'CNC Milling M2', operator: 'Vaibhav Singh', task: 'Secondary Case Audit', status: 'In Progress', progress: 85, priority: 'Medium' }
  ];

  filteredOrders: WorkOrder[] = [];
  searchQuery: string = '';
  statusFilter: string = 'All';
  showModal: boolean = false;
  isEditing: boolean = false;
  currentOrder: WorkOrder = this.getEmptyOrder();

  stats = [
    { label: 'Live Orders', value: '42', color: '#4f46e5', iconSvg: '<svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>' },
    { label: 'Completed', value: '1,280', color: '#10b981', iconSvg: '<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>' },
    { label: 'Pending', value: '8', color: '#f59e0b', iconSvg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' },
    { label: 'Efficiency', value: '94%', color: '#0ea5e9', iconSvg: '<svg viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>' }
  ];

  ngOnInit() {
    this.filteredOrders = [...this.orders];
  }

  getEmptyOrder(): WorkOrder {
    return { id: '', machine: 'CNC Milling M2', operator: 'Vaibhav Singh', task: '', status: 'Pending', progress: 0, priority: 'Medium' };
  }

  getProgressColor(status: string): string {
    switch (status) {
      case 'Completed': return '#10b981';
      case 'In Progress': return '#4f46e5';
      case 'Assigned': return '#0ea5e9';
      default: return '#94a3b8';
    }
  }

  applyFilters() {
    this.filteredOrders = this.orders.filter(o => {
      const matchesSearch = o.id.includes(this.searchQuery) || o.task.toLowerCase().includes(this.searchQuery.toLowerCase()) || o.operator.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesStatus = this.statusFilter === 'All' || o.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  openModal() {
    this.isEditing = false;
    this.currentOrder = this.getEmptyOrder();
    this.currentOrder.id = (Math.floor(Math.random() * 9000) + 1000).toString();
    this.showModal = true;
  }

  closeModal() { this.showModal = false; }

  editOrder(order: WorkOrder) {
    this.isEditing = true;
    this.currentOrder = { ...order };
    this.showModal = true;
  }

  saveOrder() {
    if (this.isEditing) {
      const idx = this.orders.findIndex(o => o.id === this.currentOrder.id);
      if (idx !== -1) this.orders[idx] = { ...this.currentOrder };
    } else {
      this.orders.unshift({ ...this.currentOrder });
    }
    this.applyFilters();
    this.closeModal();
  }

  deleteOrder(id: string) {
    if (confirm('Delete this work order?')) {
      this.orders = this.orders.filter(o => o.id !== id);
      this.applyFilters();
    }
  }
}
