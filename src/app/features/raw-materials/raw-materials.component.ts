import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface RawMaterial {
  id: string;
  name: string;
  supplier: string;
  stock: number;
  unit: string;
  lastUpdated: string;
  usageTrend: number; // Percentage change in 24h
}

@Component({
  selector: 'app-raw-materials',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="raw-materials-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Raw Material Management</h1>
          <p>Supervise industrial feedstock and supplier distribution</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" title="Export Data" (click)="onExport()">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          </button>
          <button class="btn btn-primary" (click)="openOrderModal()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white; width: 18px; height: 18px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Order Materials</span>
          </button>
        </div>
      </header>

      <!-- Usage Highlights -->
      <section class="usage-grid">
        <div class="card usage-card" *ngFor="let m of materials | slice:0:3">
          <div class="usage-header">
            <span class="material-name">{{ m.name }}</span>
            <span class="trend" [ngClass]="m.usageTrend > 0 ? 'up' : 'down'">
              {{ m.usageTrend > 0 ? '+' : '' }}{{ m.usageTrend }}% usage
            </span>
          </div>
          <div class="usage-body">
            <div class="usage-value">{{ m.stock }} {{ m.unit }} </div>
            <div class="usage-bar-bg">
                <div class="usage-bar-fill" [style.width.%]="m.stock === 0 ? 0 : 65" [ngStyle]="{'background': m.stock < 100 ? 'var(--danger)' : 'var(--primary)'}"></div>
            </div>
          </div>
          <div class="usage-footer">
            <span>Critical Reserve: 50 {{ m.unit }}</span>
          </div>
        </div>
      </section>

      <!-- Raw Materials Table -->
      <div class="card table-container">
        <div class="table-tools">
          <div class="search-input-white">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Filter materials or suppliers...">
          </div>
          <div class="status-indicators">
            <div class="indicator-item"><span class="dot running"></span> Optimal Stock</div>
            <div class="indicator-item"><span class="dot critical"></span> Critical / Out of Stock</div>
          </div>
        </div>

        <div class="table-scroll">
          <table class="industrial-table">
            <thead>
              <tr>
                <th>Material ID</th>
                <th>Material Information</th>
                <th>Supplier Vendor</th>
                <th>Stock Quantity</th>
                <th>Usage Trend</th>
                <th>Last Updated</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let mat of filteredMaterials" [class.row-alert]="mat.stock === 0">
                <td class="col-id">{{ mat.id }}</td>
                <td class="col-info">
                  <div class="info-cell">
                    <span class="main-text">{{ mat.name }}</span>
                    <span class="sub-text">Industrial Feedstock</span>
                  </div>
                </td>
                <td class="col-supplier">
                  <div class="supplier-chip">
                    <svg class="icon-svg" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
                    <span>{{ mat.supplier }}</span>
                  </div>
                </td>
                <td class="col-stock">
                  <div class="stock-display">
                    <span class="val">{{ mat.stock }}</span>
                    <span class="unit">{{ mat.unit }}</span>
                  </div>
                </td>
                <td class="col-usage">
                   <div class="usage-indicator" [ngClass]="mat.usageTrend > 5 ? 'active' : 'stable'">
                     <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                     <span>{{ mat.usageTrend > 5 ? 'Heavy Usage' : 'Steady' }}</span>
                   </div>
                </td>
                <td class="col-date">{{ mat.lastUpdated }}</td>
                <td class="col-actions text-right">
                  <button class="btn-action" (click)="refillMaterial(mat)" [title]="mat.stock === 0 ? 'Emergency Refill' : 'Refill Stock'">
                    <svg class="icon-svg" viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Order Material Modal -->
      <div class="modal-backdrop" *ngIf="showOrderModal" (click)="closeOrderModal()">
        <div class="modal-card animate-slide-up" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Refill Feedstock Order</h3>
            <button class="btn-close" (click)="closeOrderModal()">&times;</button>
          </div>
          <div class="modal-body">
            <form class="order-form">
              <div class="form-row">
                <div class="input-field">
                  <label>Select Material</label>
                  <select [(ngModel)]="newOrder.materialId" name="matId" (change)="onMaterialSelect()">
                    <option *ngFor="let m of materials" [value]="m.id">{{ m.name }}</option>
                  </select>
                </div>
                <div class="input-field">
                  <label>Supplier</label>
                  <input type="text" [value]="selectedMaterial?.supplier" disabled>
                </div>
              </div>
              <div class="input-field">
                <label>Order Quantity ({{ selectedMaterial?.unit || 'Units' }})</label>
                <input type="number" [(ngModel)]="newOrder.qty" name="orderQty">
              </div>
              <div class="input-field">
                <label>Required Completion</label>
                <input type="date" name="dueDate">
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="closeOrderModal()">Cancel</button>
            <button class="btn btn-primary" (click)="submitOrder()">Place Refill Order</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .raw-materials-container { display: flex; flex-direction: column; gap: 32px; }
    
    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
    }

    /* Usage Highlights */
    .usage-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
    .usage-card {
      padding: 24px; display: flex; flex-direction: column; gap: 16px;
      .usage-header { display: flex; justify-content: space-between; align-items: center; }
      .material-name { font-weight: 700; color: var(--text-main); font-size: 16px; }
      .trend {
        font-size: 11px; font-weight: 800; text-transform: uppercase;
        &.up { color: var(--danger); }
        &.down { color: var(--success); }
      }
      .usage-value { font-size: 24px; font-weight: 800; color: var(--text-main); }
      .usage-bar-bg { height: 6px; background: #f1f5f9; border-radius: 10px; overflow: hidden; }
      .usage-bar-fill { height: 100%; border-radius: 10px; transition: width 0.6s ease; }
      .usage-footer { font-size: 11px; font-weight: 700; color: var(--text-muted); }
    }

    /* Table & Tools */
    .table-container { padding: 0; overflow: hidden; }
    .table-tools {
      padding: 20px 28px; border-bottom: 1px solid var(--border);
      display: flex; justify-content: space-between; align-items: center; gap: 24px;
    }

    .search-input-white {
      display: flex; align-items: center; gap: 12px; padding: 10px 16px; background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 10px;
      width: 350px;
      .icon-svg { width: 18px; height: 18px; color: var(--text-muted); }
      input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14px; font-weight: 500; }
    }

    .status-indicators {
      display: flex; gap: 20px;
      .indicator-item { display: flex; align-items: center; gap: 8px; font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); }
      .dot { width: 6px; height: 6px; border-radius: 50%; }
      .dot.running { background: var(--success); }
      .dot.critical { background: var(--danger); }
    }

    .industrial-table {
      width: 100%; border-collapse: collapse;
      th { padding: 18px 28px; background: #fafbfc; border-bottom: 1px solid var(--border-strong); color: var(--text-muted); font-size: 11px; font-weight: 800; text-transform: uppercase; text-align: left; }
      td { padding: 20px 28px; border-bottom: 1px solid var(--border); font-size: 14px; color: var(--text-sidebar); }
      tr:last-child td { border-bottom: none; }
      tr:hover td { background: #fcfdfe; }
      tr.row-alert td { background: #fff1f2 !important; }

      .col-id { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--text-muted); font-size: 12px; }
      .info-cell { display: flex; flex-direction: column; gap: 2px; }
      .main-text { font-weight: 700; color: var(--text-main); }
      .sub-text { font-size: 11px; color: var(--text-muted); }

      .supplier-chip {
        display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; background: #f1f5f9; border-radius: 8px; border: 1px solid var(--border-strong);
        font-size: 12px; font-weight: 700; color: var(--text-sidebar);
        .icon-svg { width: 14px; height: 14px; color: var(--text-muted); }
      }

      .stock-display {
        display: flex; align-items: baseline; gap: 4px;
        .val { font-weight: 800; color: var(--text-main); font-size: 16px; }
        .unit { font-size: 11px; font-weight: 700; color: var(--text-muted); }
      }

      .usage-indicator {
        display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700;
        .icon-svg { width: 14px; height: 14px; stroke-width: 3; }
        &.active { color: var(--danger); }
        &.stable { color: var(--success); }
      }

      .col-date { font-weight: 600; color: var(--text-muted); font-size: 13px; }

      .btn-action {
        width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid var(--border-strong); border-radius: 8px; cursor: pointer; color: var(--text-muted);
        &:hover { color: var(--primary); border-color: var(--primary); background: var(--primary-transparent); }
        .icon-svg { width: 18px; height: 18px; }
      }
    }
  `]
})
export class RawMaterialsComponent implements OnInit {
  constructor(private sanitizer: DomSanitizer) { }

  sanitize(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  materials: RawMaterial[] = [
    { id: 'RM-9021', name: 'Aluminum Alloy T6', supplier: 'Metals Corp.', stock: 1250, unit: 'Kg', lastUpdated: 'Today, 09:42 AM', usageTrend: 12 },
    { id: 'RM-9022', name: 'Polymer Resin L2', supplier: 'ChemWorks Inc.', stock: 450, unit: 'Kg', lastUpdated: 'Today, 11:15 AM', usageTrend: 4 },
    { id: 'RM-9023', name: 'Copper Wiring 2mm', supplier: 'ElectraSource', stock: 2100, unit: 'Meters', lastUpdated: 'Yesterday, 04:30 PM', usageTrend: -2 },
    { id: 'RM-9024', name: 'High-Temp Glass', supplier: 'CrystalClear', stock: 0, unit: 'Units', lastUpdated: '3 days ago', usageTrend: 45 },
    { id: 'RM-9025', name: 'Titanium Powder', supplier: 'Titan Industrial', stock: 85, unit: 'Kg', lastUpdated: 'Today, 08:00 AM', usageTrend: 18 },
    { id: 'RM-9026', name: 'Coolant Solution', supplier: 'Fluids Pro', stock: 240, unit: 'Liters', lastUpdated: 'Yesterday, 02:00 PM', usageTrend: 0 }
  ];

  filteredMaterials: RawMaterial[] = [];
  searchQuery: string = '';
  showOrderModal = false;
  selectedMaterial: RawMaterial | null = null;
  newOrder = { materialId: '', qty: 500 };

  ngOnInit() {
    this.applyFilters();
  }

  applyFilters() {
    this.filteredMaterials = this.materials.filter(m => {
      return m.id.includes(this.searchQuery) ||
        m.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        m.supplier.toLowerCase().includes(this.searchQuery.toLowerCase());
    });
  }

  onExport() {
    alert('Exporting feedstock data to CSV...');
  }

  openOrderModal() {
    this.selectedMaterial = this.materials[0];
    this.newOrder.materialId = this.selectedMaterial.id;
    this.showOrderModal = true;
  }

  closeOrderModal() {
    this.showOrderModal = false;
  }

  onMaterialSelect() {
    this.selectedMaterial = this.materials.find(m => m.id === this.newOrder.materialId) || null;
  }

  submitOrder() {
    if (this.selectedMaterial) {
      this.selectedMaterial.stock += this.newOrder.qty;
      this.selectedMaterial.lastUpdated = 'Just Now';
      this.applyFilters();
      alert(`Refill order for ${this.newOrder.qty} ${this.selectedMaterial.unit} of ${this.selectedMaterial.name} has been processed.`);
    }
    this.closeOrderModal();
  }

  refillMaterial(mat: RawMaterial) {
    if (confirm(`Quick refill 500 ${mat.unit} of ${mat.name}?`)) {
      mat.stock += 500;
      mat.lastUpdated = 'Just Now';
      this.applyFilters();
    }
  }
}
