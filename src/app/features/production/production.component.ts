import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface ProductionOrder {
  id: string;
  product: string;
  quantity: number;
  startDate: string;
  endDate: string;
  status: 'Scheduled' | 'In Production' | 'Paused' | 'Completed';
}

@Component({
  selector: 'app-production',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="production-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Production Orders</h1>
          <p>Management and monitoring of factory work orders</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">
          <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 18px; height: 18px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span>Create Order</span>
        </button>
      </header>

      <!-- Filter Bar -->
      <div class="card filter-bar">
        <div class="search-input-group">
          <svg class="search-icon icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search by Order ID or product name...">
        </div>
        <div class="filter-group">
          <label>Status:</label>
          <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="filter-select">
            <option value="All">All Transactions</option>
            <option value="Scheduled">Scheduled</option>
            <option value="In Production">In Production</option>
            <option value="Paused">Paused</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <!-- Data Table -->
      <div class="card table-container">
        <div class="table-scroll">
          <table class="premium-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Product Information</th>
                <th>Units</th>
                <th>Timeframe</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let order of filteredOrders">
                <td class="col-id">#{{ order.id }}</td>
                <td class="col-product">
                  <div class="product-cell">
                    <span class="product-name">{{ order.product }}</span>
                    <span class="product-sub">Standard Batch Optimization</span>
                  </div>
                </td>
                <td class="col-qty">{{ order.quantity | number }}</td>
                <td class="col-dates">
                  <div class="date-cell">
                    <span>{{ order.startDate | date:'MMM d' }}</span>
                    <svg class="icon-svg arrow" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                    <span>{{ order.endDate | date:'MMM d' }}</span>
                  </div>
                </td>
                <td class="col-status">
                  <span class="status-pill" [ngClass]="order.status.toLowerCase().replace(' ', '-')">
                    <span class="dot"></span>
                    {{ order.status }}
                  </span>
                </td>
                <td class="col-actions">
                  <div class="action-buttons">
                    <button class="btn-action edit" (click)="editOrder(order)" title="Edit Order">
                      <svg class="icon-svg" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="btn-action delete" (click)="deleteOrder(order.id)" title="Delete Order">
                      <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div class="table-footer">
          <span class="rows-info">Showing {{ filteredOrders.length }} of {{ orders.length }} entries</span>
          <div class="pagination-controls">
            <button class="btn-pager" disabled>Previous</button>
            <button class="btn-pager active">1</button>
            <button class="btn-pager">Next</button>
          </div>
        </div>
      </div>

      <!-- CRUD Modal -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-content animate-slide-up" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditing ? 'Edit' : 'Create' }} Production Order</h3>
            <button class="btn-close" (click)="closeModal()">&times;</button>
          </div>
          <div class="modal-body">
            <form class="order-form">
              <div class="input-field">
                <label>Target Product</label>
                <input type="text" [(ngModel)]="currentOrder.product" name="product" placeholder="Enter product name...">
              </div>
              <div class="input-field">
                <label>Production Quantity</label>
                <input type="number" [(ngModel)]="currentOrder.quantity" name="quantity">
              </div>
              <div class="input-row">
                <div class="input-field">
                  <label>Scheduled Start</label>
                  <input type="date" [(ngModel)]="currentOrder.startDate" name="startDate">
                </div>
                <div class="input-field">
                  <label>Expected Completion</label>
                  <input type="date" [(ngModel)]="currentOrder.endDate" name="endDate">
                </div>
              </div>
              <div class="input-field">
                <label>Initial Status</label>
                <select [(ngModel)]="currentOrder.status" name="status">
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Production">In Production</option>
                  <option value="Paused">Paused</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeModal()">Cancel</button>
            <button class="btn btn-primary" (click)="saveOrder()">
              {{ isEditing ? 'Update Records' : 'Release Order' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .production-container { display: flex; flex-direction: column; gap: 32px; }
    
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* Filter Bar */
    .filter-bar {
      padding: 20px 28px; display: flex; gap: 24px; align-items: center;
      background: #fff;
    }
    .search-input-group {
      flex: 1; position: relative; display: flex; align-items: center;
      .search-icon { position: absolute; left: 16px; color: var(--text-muted); width: 18px; height: 18px; }
      input {
        width: 100%; padding: 12px 16px 12px 48px; border-radius: 10px;
        border: 1px solid var(--border-strong); background: #fdfdfd; outline: none;
        font-family: inherit; font-size: 14.5px; font-weight: 500; transition: 0.2s;
        &:focus { border-color: var(--primary); background: #fff; }
      }
    }
    .filter-group {
      display: flex; align-items: center; gap: 12px;
      label { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
      .filter-select {
        padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border-strong);
        background: #fff; font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer;
      }
    }

    /* Table */
    .table-container { padding: 0; overflow: hidden; }
    .table-scroll { width: 100%; overflow-x: auto; }
    .premium-table {
      width: 100%; border-collapse: collapse;
      
      th {
        padding: 18px 24px; background: #fafbfc; border-bottom: 1px solid var(--border-strong);
        color: var(--text-muted); font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; text-align: left;
      }
      
      td { padding: 20px 24px; border-bottom: 1px solid var(--border); font-size: 14px; }
      tr:last-child td { border-bottom: none; }
      tr:hover td { background: #fcfdfe; }
      
      .col-id { font-weight: 700; color: var(--text-muted); font-family: 'JetBrains Mono', monospace; font-size: 12.5px; }
      .product-cell { display: flex; flex-direction: column; gap: 2px; }
      .product-name { font-weight: 700; color: var(--text-main); font-size: 14.5px; }
      .product-sub { font-size: 11px; color: var(--text-muted); }
      .col-qty { font-weight: 700; color: var(--text-sidebar); }
      .date-cell {
        display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--text-muted);
        .arrow { width: 14px; color: var(--primary-light); stroke-width: 3; }
      }
      
      .status-pill {
        display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 20px;
        font-size: 12px; font-weight: 700;
        .dot { width: 6px; height: 6px; border-radius: 50%; }
        
        &.completed { background: #dcfce7; color: #059669; .dot { background: #10b981; } }
        &.in-production { background: #e0e7ff; color: #4f46e5; .dot { background: #6366f1; } }
        &.scheduled { background: #fef3c7; color: #d97706; .dot { background: #f59e0b; } }
        &.paused { background: #fee2e2; color: #dc2626; .dot { background: #ef4444; } }
      }

      .action-buttons { display: flex; justify-content: flex-end; gap: 8px; }
      .btn-action {
        width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
        background: #fff; border: 1px solid var(--border-strong); border-radius: 8px; cursor: pointer;
        transition: 0.2s; color: var(--text-muted);
        &:hover { color: var(--primary); border-color: var(--primary-light); }
        &.delete:hover { color: var(--danger); border-color: #fca5a5; }
        svg { width: 18px; height: 18px; }
      }
    }

    .table-footer {
      padding: 16px 24px; display: flex; justify-content: space-between; align-items: center;
      background: #fafbfc; border-top: 1px solid var(--border-strong);
      .rows-info { font-size: 13px; color: var(--text-muted); font-weight: 600; }
      .pagination-controls { display: flex; gap: 8px; }
      .btn-pager {
        padding: 6px 12px; border-radius: 8px; border: 1px solid var(--border-strong);
        background: #fff; font-size: 12.5px; font-weight: 600; cursor: pointer;
        &.active { background: var(--primary); color: #fff; border-color: var(--primary); }
        &:disabled { opacity: 0.5; cursor: not-allowed; }
      }
    }

    /* Modal Backdrop */
    .modal-backdrop {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; z-index: 1000;
    }
    .modal-content {
      background: #fff; border-radius: var(--radius-xl); width: 100%; max-width: 600px;
      box-shadow: var(--shadow-premium); overflow: hidden;
    }
    .modal-header {
      padding: 24px 30px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;
      h3 { font-size: 20px; font-weight: 700; color: var(--text-main); }
      .btn-close { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--text-muted); }
    }
    .modal-body { padding: 30px; }
    .order-form { display: flex; flex-direction: column; gap: 24px; }
    .input-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .input-field {
      display: flex; flex-direction: column; gap: 8px;
      label { font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
      input, select {
        padding: 12px; border-radius: 10px; border: 1px solid var(--border-strong);
        outline: none; font-family: inherit; font-size: 14.5px; font-weight: 500;
        &:focus { border-color: var(--primary); }
      }
    }
    .modal-footer {
      padding: 24px 30px; border-top: 1px solid var(--border); background: #fafbfc;
      display: flex; justify-content: flex-end; gap: 12px;
    }
  `]
})
export class ProductionComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  orders: ProductionOrder[] = [
    { id: '1001', product: 'Smart Hub Max', quantity: 1500, startDate: '2026-03-01', endDate: '2026-03-15', status: 'Completed' },
    { id: '1002', product: 'Oled Panel X4', quantity: 2400, startDate: '2026-03-05', endDate: '2026-03-20', status: 'In Production' },
    { id: '1003', product: 'Battery Pack L2', quantity: 5000, startDate: '2026-03-10', endDate: '2026-03-25', status: 'In Production' },
    { id: '1004', product: 'Micro Controller', quantity: 10000, startDate: '2026-03-12', endDate: '2026-04-01', status: 'Scheduled' },
    { id: '1005', product: 'Aluminum Chassis', quantity: 800, startDate: '2026-03-08', endDate: '2026-03-14', status: 'Paused' },
    { id: '1006', product: 'Optical Sensor', quantity: 3200, startDate: '2026-03-15', endDate: '2026-03-25', status: 'Scheduled' }
  ];

  filteredOrders: ProductionOrder[] = [];
  searchQuery: string = '';
  statusFilter: string = 'All';

  showModal: boolean = false;
  isEditing: boolean = false;
  currentOrder: ProductionOrder = this.getEmptyOrder();

  ngOnInit() {
    this.filteredOrders = [...this.orders];
  }

  getEmptyOrder(): ProductionOrder {
    return { id: '', product: '', quantity: 0, startDate: '', endDate: '', status: 'Scheduled' };
  }

  applyFilters() {
    this.filteredOrders = this.orders.filter(o => {
      const matchesSearch = o.id.includes(this.searchQuery) ||
        o.product.toLowerCase().includes(this.searchQuery.toLowerCase());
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

  closeModal() {
    this.showModal = false;
  }

  editOrder(order: ProductionOrder) {
    this.isEditing = true;
    this.currentOrder = { ...order };
    this.showModal = true;
  }

  saveOrder() {
    if (this.isEditing) {
      const index = this.orders.findIndex(o => o.id === this.currentOrder.id);
      if (index !== -1) {
        this.orders[index] = { ...this.currentOrder };
      }
    } else {
      this.orders.unshift({ ...this.currentOrder });
    }
    this.applyFilters();
    this.closeModal();
  }

  deleteOrder(id: string) {
    if (confirm('Are you sure you want to delete this production record?')) {
      this.orders = this.orders.filter(o => o.id !== id);
      this.applyFilters();
    }
  }
}
