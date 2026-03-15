import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface PurchaseOrder {
    id: string;
    vendor: string;
    amount: number;
    status: 'Draft' | 'Sent' | 'Received' | 'Cancelled';
    date: string;
    expectedDelivery: string;
}

@Component({
    selector: 'app-purchase-orders',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="procurement-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Purchase Orders</h1>
          <p>Procurement lifecycle management and vendor supply chain audit</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="onExport()">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Audit Log</span>
          </button>
          <button class="btn btn-primary" (click)="openPOModal()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Create PO</span>
          </button>
        </div>
      </header>

      <!-- Search and Filter Bar -->
      <section class="card filter-bar">
        <div class="search-box">
          <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search by PO ID, Vendor, or Status...">
        </div>
        <div class="filter-group">
          <label>Audit Status:</label>
          <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="premium-select">
            <option value="All">All Transactions</option>
            <option value="Draft">Draft</option>
            <option value="Sent">Sent</option>
            <option value="Received">Received</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </section>

      <!-- PO Listings -->
      <div class="card table-card">
        <div class="table-scroll">
          <table class="procurement-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Supplier / Vendor</th>
                <th>Order Date</th>
                <th>Expected ETA</th>
                <th>Total Value</th>
                <th>Status</th>
                <th class="text-right">Manage</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let po of filteredOrders">
                <td class="col-id">#{{ po.id }}</td>
                <td class="col-vendor">
                  <div class="vendor-cell">
                    <span class="vendor-name">{{ po.vendor }}</span>
                    <span class="vendor-sub">Preferred Industrial Partner</span>
                  </div>
                </td>
                <td class="col-date">{{ po.date }}</td>
                <td class="col-eta">{{ po.expectedDelivery }}</td>
                <td class="col-amount">
                  <span class="currency">₹</span>
                  <span class="val">{{ po.amount | number:'1.2-2' }}</span>
                </td>
                <td class="col-status">
                  <span class="status-pill" [ngClass]="po.status.toLowerCase()">
                    <span class="dot"></span>
                    {{ po.status }}
                  </span>
                </td>
                <td class="col-actions text-right">
                  <div class="action-set">
                    <button class="btn-action" title="View PDF" (click)="viewInvoice(po)">
                      <svg class="icon-svg" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    </button>
                    <button class="btn-action edit" title="Edit Order" (click)="editPO(po)">
                      <svg class="icon-svg" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="table-footer">
          <span class="footer-info">Showing {{ filteredOrders.length }} of {{ orders.length }} procurement records</span>
        </div>
      </div>

      <!-- New PO Modal -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closePOModal()">
        <div class="modal-content animate-slide-up" (click)="$event.stopPropagation()">
            <div class="modal-header">
                <h3>Industrial Procurement Request</h3>
                <button class="btn-close" (click)="closePOModal()">&times;</button>
            </div>
            <div class="modal-body">
                <form class="po-form">
                    <div class="field">
                        <label>Select Vendor</label>
                        <select [(ngModel)]="currentPO.vendor" name="vendor">
                            <option value="Apex Industrial Supplies">Apex Industrial Supplies</option>
                            <option value="Titan Logistics & Materials">Titan Logistics & Materials</option>
                            <option value="Precision Components Ltd">Precision Components Ltd</option>
                            <option value="Hindustan Steel Corp">Hindustan Steel Corp</option>
                        </select>
                    </div>
                    <div class="row-2">
                        <div class="field">
                            <label>Order Amount (₹)</label>
                            <input type="number" [(ngModel)]="currentPO.amount" name="amount" placeholder="0.00">
                        </div>
                        <div class="field">
                            <label>Status</label>
                            <select [(ngModel)]="currentPO.status" name="status">
                                <option value="Draft">Draft</option>
                                <option value="Sent">Sent</option>
                            </select>
                        </div>
                    </div>
                    <div class="field">
                        <label>Expected Delivery Date</label>
                        <input type="date" [(ngModel)]="currentPO.expectedDelivery" name="delivery">
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" (click)="closePOModal()">Discard Request</button>
                <button class="btn btn-primary" (click)="savePO()">
                    {{ isEditing ? 'Update Order' : 'Initialize Purchase' }}
                </button>
            </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .procurement-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* Filter Bar */
    .filter-bar {
      padding: 20px 28px; display: flex; justify-content: space-between; align-items: center; gap: 24px;
    }
    .search-box {
        flex: 1; display: flex; align-items: center; gap: 12px; padding: 12px 18px; 
        background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 12px;
        .icon-svg { width: 18px; height: 18px; color: var(--text-muted); }
        input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14.5px; font-weight: 500; }
    }
    .premium-select {
        padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border-strong);
        background: #fff; font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer;
    }

    /* Table */
    .table-card { padding: 0; overflow: hidden; }
    .table-scroll { width: 100%; overflow-x: auto; }
    .procurement-table {
      width: 100%; border-collapse: collapse;
      th { 
        padding: 18px 28px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); 
        text-align: left; font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.8px;
      }
      td { padding: 22px 28px; border-bottom: 1px solid var(--border); font-size: 14px; vertical-align: middle; }
      tr:last-child td { border-bottom: none; }
      tr:hover td { background: #fcfdfe; }

      .col-id { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--text-muted); font-size: 12.5px; }
      .vendor-cell { display: flex; flex-direction: column; gap: 2px; }
      .vendor-name { font-weight: 700; color: var(--text-main); font-size: 14.5px; }
      .vendor-sub { font-size: 11px; color: var(--text-muted); }

      .col-amount {
          font-family: 'JetBrains Mono', monospace; font-weight: 800; color: var(--text-sidebar);
          .currency { color: var(--primary); margin-right: 4px; }
      }

      .status-pill {
        display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700;
        .dot { width: 6px; height: 6px; border-radius: 50%; }
        &.received { background: #dcfce7; color: #15803d; .dot { background: #22c55e; } }
        &.sent { background: #e0f2fe; color: #0369a1; .dot { background: #0ea5e9; } }
        &.draft { background: #f1f5f9; color: #475569; .dot { background: #94a3b8; } }
        &.cancelled { background: #fee2e2; color: #b91c1c; .dot { background: #ef4444; } }
      }

      .action-set { display: flex; gap: 8px; justify-content: flex-end; }
      .btn-action {
        width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
        background: #fff; border: 1px solid var(--border-strong); border-radius: 8px; cursor: pointer; color: var(--text-muted); transition: 0.2s;
        &:hover { color: var(--primary); border-color: var(--primary); background: var(--primary-transparent); }
        &.edit:hover { background: #fef3c7; border-color: #f59e0b; color: #b45309; }
        .icon-svg { width: 18px; }
      }
    }

    .table-footer { padding: 18px 28px; background: #fafbfc; border-top: 1px solid var(--border-strong); color: var(--text-muted); font-size: 13px; font-weight: 600; }

    /* Modal */
    .modal-backdrop {
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
        background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px); 
        display: flex; align-items: center; justify-content: center; z-index: 1000;
    }
    .modal-content { background: #fff; border-radius: 16px; width: 100%; max-width: 550px; box-shadow: var(--shadow-premium); overflow: hidden; }
    .modal-header {
        padding: 24px 30px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;
        h3 { font-size: 20px; font-weight: 800; color: var(--text-main); letter-spacing: -0.5px; }
        .btn-close { background: none; border: none; font-size: 28px; cursor: pointer; color: var(--text-muted); }
    }
    .modal-body { padding: 30px; }
    .po-form { display: flex; flex-direction: column; gap: 24px; }
    .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .field {
        display: flex; flex-direction: column; gap: 8px;
        label { font-size: 11px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        input, select {
            padding: 12px; border-radius: 10px; border: 1px solid var(--border-strong); font-family: inherit; font-size: 14.5px; font-weight: 500; outline: none;
            &:focus { border-color: var(--primary); background: #fff; }
        }
    }
    .modal-footer { padding: 24px 30px; border-top: 1px solid var(--border); background: #fafbfc; display: flex; justify-content: flex-end; gap: 12px; }
  `]
})
export class PurchaseOrdersComponent implements OnInit {
    constructor(private sanitizer: DomSanitizer) { }

    sanitize(html: string): SafeHtml {
        return this.sanitizer.bypassSecurityTrustHtml(html);
    }

    orders: PurchaseOrder[] = [
        { id: 'PO-9901', vendor: 'Apex Industrial Supplies', amount: 154200.00, status: 'Received', date: '2026-03-01', expectedDelivery: '2026-03-05' },
        { id: 'PO-9902', vendor: 'Titan Logistics & Materials', amount: 84000.50, status: 'Sent', date: '2026-03-05', expectedDelivery: '2026-03-12' },
        { id: 'PO-9903', vendor: 'Precision Components Ltd', amount: 320000.00, status: 'Sent', date: '2026-03-08', expectedDelivery: '2026-03-20' },
        { id: 'PO-9904', vendor: 'Hindustan Steel Corp', amount: 12500.00, status: 'Draft', date: '2026-03-10', expectedDelivery: '2026-03-15' },
        { id: 'PO-9905', vendor: 'Apex Industrial Supplies', amount: 45000.00, status: 'Cancelled', date: '2026-02-28', expectedDelivery: '2026-03-03' }
    ];

    filteredOrders: PurchaseOrder[] = [];
    searchQuery: string = '';
    statusFilter: string = 'All';
    showModal = false;
    isEditing = false;
    currentPO: PurchaseOrder = this.getEmptyPO();

    ngOnInit() {
        this.applyFilters();
    }

    getEmptyPO(): PurchaseOrder {
        return { id: '', vendor: 'Apex Industrial Supplies', amount: 0, status: 'Draft', date: new Date().toISOString().split('T')[0], expectedDelivery: '' };
    }

    applyFilters() {
        this.filteredOrders = this.orders.filter(o => {
            const matchesSearch = o.id.includes(this.searchQuery) || o.vendor.toLowerCase().includes(this.searchQuery.toLowerCase());
            const matchesStatus = this.statusFilter === 'All' || o.status === this.statusFilter;
            return matchesSearch && matchesStatus;
        });
    }

    openPOModal() {
        this.isEditing = false;
        this.currentPO = this.getEmptyPO();
        this.currentPO.id = 'PO-' + (Math.floor(Math.random() * 9000) + 1000);
        this.showModal = true;
    }

    closePOModal() { this.showModal = false; }

    editPO(po: PurchaseOrder) {
        this.isEditing = true;
        this.currentPO = { ...po };
        this.showModal = true;
    }

    savePO() {
        if (this.isEditing) {
            const idx = this.orders.findIndex(o => o.id === this.currentPO.id);
            if (idx !== -1) this.orders[idx] = { ...this.currentPO };
        } else {
            this.orders.unshift({ ...this.currentPO });
        }
        this.applyFilters();
        this.closePOModal();
    }

    viewInvoice(po: PurchaseOrder) {
        alert(`Generating digital invoice for Order ${po.id}... Ready to Print/Export.`);
    }

    onExport() {
        alert('Exporting Purchase Audit Log (CSV/PDF)...');
    }
}
