import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  minLevel: number;
  unit: string;
}

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="inventory-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Inventory Management</h1>
          <p>Track factory supplies, spare parts, and raw materials</p>
        </div>
        <button class="btn btn-primary" (click)="openModal()">
          <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 18px; height: 18px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span>Add New Item</span>
        </button>
      </header>

      <!-- Search and Filters -->
      <section class="card filter-bar">
        <div class="search-wrap">
          <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search by name, ID or category...">
        </div>
        <div class="filter-actions">
          <select [(ngModel)]="categoryFilter" (change)="applyFilters()" class="select-white">
            <option value="All">All Categories</option>
            <option value="Mechanical">Mechanical</option>
            <option value="Electrical">Electrical</option>
            <option value="Raw Materials">Raw Materials</option>
            <option value="Packaging">Packaging</option>
          </select>
          <div class="divider"></div>
          <div class="stock-status-legend">
            <div class="legend-item"><span class="dot in-stock"></span> In Stock</div>
            <div class="legend-item"><span class="dot low-stock"></span> Low Stock</div>
            <div class="legend-item"><span class="dot out-of-stock"></span> Out of Stock</div>
          </div>
        </div>
      </section>

      <!-- Inventory Table -->
      <div class="card table-container">
        <div class="table-scroll">
          <table class="professional-table">
            <thead>
              <tr>
                <th>Item ID</th>
                <th>Item Description</th>
                <th>Category</th>
                <th>Stock Level</th>
                <th>Min Level</th>
                <th>Status</th>
                <th class="text-right">Manage</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of filteredItems" [class.row-alert]="getStatus(item) === 'Out of Stock'">
                <td class="col-id">#{{ item.id }}</td>
                <td class="col-name">
                  <div class="item-cell">
                    <span class="main-name">{{ item.name }}</span>
                    <span class="sub-name">Standard Industrial Unit</span>
                  </div>
                </td>
                <td class="col-category">
                  <span class="cat-chip">{{ item.category }}</span>
                </td>
                <td class="col-stock">
                  <div class="stock-cell">
                    <span class="stock-val">{{ item.stock }}</span>
                    <span class="stock-unit">{{ item.unit }}</span>
                  </div>
                </td>
                <td class="col-min">{{ item.minLevel }} {{ item.unit }}</td>
                <td class="col-status">
                  <span class="status-pill" [ngClass]="getStatus(item).toLowerCase().split(' ').join('-')">
                    <span class="dot"></span>
                    {{ getStatus(item) }}
                  </span>
                </td>
                <td class="col-actions">
                  <div class="action-buttons">
                    <button class="btn-icon" (click)="editItem(item)" title="Edit">
                      <svg class="icon-svg" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="btn-icon delete" (click)="deleteItem(item.id)" title="Delete">
                      <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="table-footer">
          <span class="footer-info">Showing {{ filteredItems.length }} of {{ inventoryItems.length }} inventory items</span>
        </div>
      </div>

      <!-- Modal Interface -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-card animate-slide-up" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ isEditing ? 'Edit' : 'Initialize' }} Inventory Item</h3>
            <button class="btn-close" (click)="closeModal()">&times;</button>
          </div>
          <div class="modal-body">
            <form class="entry-form">
              <div class="form-row">
                <div class="input-field">
                  <label>Item Name</label>
                  <input type="text" [(ngModel)]="currentItem.name" name="name" placeholder="e.g. Servo Motor AX-4">
                </div>
                <div class="input-field">
                  <label>Asset Category</label>
                  <select [(ngModel)]="currentItem.category" name="category">
                    <option value="Mechanical">Mechanical</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Raw Materials">Raw Materials</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="input-field">
                  <label>Stock Quantity</label>
                  <input type="number" [(ngModel)]="currentItem.stock" name="stock">
                </div>
                <div class="input-field">
                  <label>Safety Minimum Level</label>
                  <input type="number" [(ngModel)]="currentItem.minLevel" name="minLevel">
                </div>
              </div>
              <div class="input-field">
                <label>Unit of Measurement</label>
                <select [(ngModel)]="currentItem.unit" name="unit">
                  <option value="Units">Units</option>
                  <option value="Kg">Kilogram (Kg)</option>
                  <option value="Meters">Meters</option>
                  <option value="Box">Standard Box</option>
                </select>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeModal()">Discard</button>
            <button class="btn btn-primary" (click)="saveItem()">
              {{ isEditing ? 'Confirm Changes' : 'Add to Catalog' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .inventory-container { display: flex; flex-direction: column; gap: 32px; }
    
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* Filter Bar */
    .filter-bar {
      padding: 20px 28px; display: flex; justify-content: space-between; align-items: center; gap: 24px;
    }

    .search-wrap {
      flex: 1; display: flex; align-items: center; gap: 12px; padding: 10px 16px; background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 10px;
      .icon-svg { width: 18px; height: 18px; color: var(--text-muted); }
      input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14.5px; font-weight: 500; }
    }

    .filter-actions { display: flex; align-items: center; gap: 20px; }
    .select-white { padding: 10px 16px; border-radius: 10px; border: 1px solid var(--border-strong); background: #fff; font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; }
    .divider { width: 1px; height: 24px; background: var(--border-strong); }

    .stock-status-legend {
      display: flex; gap: 16px;
      .legend-item { display: flex; align-items: center; gap: 8px; font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); }
      .dot { width: 6px; height: 6px; border-radius: 50%; }
      .dot.in-stock { background: var(--success); }
      .dot.low-stock { background: var(--warning); }
      .dot.out-of-stock { background: var(--danger); }
    }

    /* Professional Table */
    .table-container { padding: 0; }
    .monitoring-table { width: 100%; border-collapse: collapse; }
    th { padding: 18px 28px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); color: var(--text-muted); font-size: 11px; font-weight: 800; text-transform: uppercase; text-align: left; }
    td { padding: 20px 28px; border-bottom: 1px solid var(--border); font-size: 14px; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: #fcfdfe; }
    tr.row-alert td { background: #fff1f2 !important; }
    tr.row-alert:hover td { background: #ffe4e6 !important; }

    .col-id { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--text-muted); font-size: 12px; }
    .item-cell { display: flex; flex-direction: column; gap: 2px; }
    .main-name { font-weight: 700; color: var(--text-main); }
    .sub-name { font-size: 11px; color: var(--text-muted); }

    .cat-chip { padding: 4px 10px; background: #f1f5f9; border: 1px solid var(--border-strong); border-radius: 6px; font-size: 11px; font-weight: 700; color: var(--text-sidebar); }

    .stock-cell {
      display: flex; align-items: baseline; gap: 4px;
      .stock-val { font-weight: 800; color: var(--text-main); font-size: 16px; }
      .stock-unit { font-size: 11px; font-weight: 700; color: var(--text-muted); }
    }

    .col-min { font-weight: 600; color: var(--text-muted); font-size: 13px; }

    .status-pill {
      display: inline-flex; align-items: center; gap: 8px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 700;
      .dot { width: 6px; height: 6px; border-radius: 50%; }
      &.in-stock { background: #dcfce7; color: #15803d; .dot { background: #22c55e; } }
      &.low-stock { background: #fef3c7; color: #b45309; .dot { background: #f59e0b; } }
      &.out-of-stock { background: #fee2e2; color: #b91c1c; .dot { background: #ef4444; } }
    }

      .action-buttons { display: flex; gap: 6px; justify-content: flex-end; }
    .btn-icon {
      width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid var(--border-strong); border-radius: 8px; cursor: pointer; color: var(--text-muted);
      &:hover { color: var(--primary); border-color: var(--primary); }
      &.delete:hover { color: var(--danger); border-color: #fca5a5; }
      .icon-svg { width: 17px; height: 17px; }
    }

    .table-footer { padding: 16px 28px; background: #fafbfc; border-top: 1px solid var(--border-strong); .footer-info { font-size: 13px; color: var(--text-muted); font-weight: 600; } }

    .professional-table { width: 100%; border-collapse: collapse; }
  `]
})
export class InventoryComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  inventoryItems: InventoryItem[] = [
    { id: 'INV-4401', name: 'Servo Motor AX-4', category: 'Electrical', stock: 42, minLevel: 10, unit: 'Units' },
    { id: 'INV-4402', name: 'Steel Sheets (Grade A)', category: 'Raw Materials', stock: 850, minLevel: 200, unit: 'Kg' },
    { id: 'INV-4403', name: 'Hydraulic Valve V2', category: 'Mechanical', stock: 4, minLevel: 12, unit: 'Units' },
    { id: 'INV-4404', name: 'High-Temp Lubricant', category: 'Mechanical', stock: 0, minLevel: 4, unit: 'Box' },
    { id: 'INV-4405', name: 'PCB Controllers', category: 'Electrical', stock: 120, minLevel: 50, unit: 'Units' },
    { id: 'INV-4406', name: 'Secondary Packaging', category: 'Packaging', stock: 4200, minLevel: 1000, unit: 'Meters' }
  ];

  filteredItems: InventoryItem[] = [];
  searchQuery: string = '';
  categoryFilter: string = 'All';
  showModal: boolean = false;
  isEditing: boolean = false;
  currentItem: InventoryItem = this.getEmptyItem();

  ngOnInit() {
    this.applyFilters();
  }

  getEmptyItem(): InventoryItem {
    return { id: '', name: '', category: 'Mechanical', stock: 0, minLevel: 0, unit: 'Units' };
  }

  getStatus(item: InventoryItem): string {
    if (item.stock === 0) return 'Out of Stock';
    if (item.stock <= item.minLevel) return 'Low Stock';
    return 'In Stock';
  }

  applyFilters() {
    this.filteredItems = this.inventoryItems.filter(i => {
      const matchesSearch = i.id.includes(this.searchQuery) || i.name.toLowerCase().includes(this.searchQuery.toLowerCase()) || i.category.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesCat = this.categoryFilter === 'All' || i.category === this.categoryFilter;
      return matchesSearch && matchesCat;
    });
  }

  openModal() {
    this.isEditing = false;
    this.currentItem = this.getEmptyItem();
    this.currentItem.id = (Math.floor(Math.random() * 9000) + 1000).toString();
    this.showModal = true;
  }

  closeModal() { this.showModal = false; }

  editItem(item: InventoryItem) {
    this.isEditing = true;
    this.currentItem = { ...item };
    this.showModal = true;
  }

  saveItem() {
    if (this.isEditing) {
      const idx = this.inventoryItems.findIndex(i => i.id === this.currentItem.id);
      if (idx !== -1) this.inventoryItems[idx] = { ...this.currentItem };
    } else {
      this.inventoryItems.unshift({ ...this.currentItem });
    }
    this.applyFilters();
    this.closeModal();
  }

  deleteItem(id: string) {
    if (confirm('Permanently delete this item from inventory?')) {
      this.inventoryItems = this.inventoryItems.filter(i => i.id !== id);
      this.applyFilters();
    }
  }
}
