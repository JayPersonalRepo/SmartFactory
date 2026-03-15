import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

interface Vendor {
    id: string;
    name: string;
    category: 'Supplies' | 'Logistics' | 'Maintenance' | 'Raw Materials';
    rating: number; // 0-5
    reliability: number; // 0-100%
    contact: string;
    email: string;
    lastOrder: string;
    status: 'Active' | 'On Hold' | 'Under Review';
}

@Component({
    selector: 'app-vendors',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="vendors-container animate-slide-up">
      <header class="page-header">
        <div class="header-text">
          <h1>Vendor Ecosystem</h1>
          <p>Supplier relationship management and performance reliability index</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="onCompare()">
            <svg class="icon-svg" viewBox="0 0 24 24"><path d="M16 3h5v5"></path><path d="M8 3H3v5"></path><path d="M21 16v5h-5"></path><path d="M3 16v5h5"></path><path d="M15 9l-6 6"></path></svg>
            <span>Compare</span>
          </button>
          <button class="btn btn-primary" (click)="openVendorModal()">
            <svg class="icon-svg" viewBox="0 0 24 24" style="stroke: white;"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" y1="8" x2="19" y2="14"></line><line x1="16" y1="11" x2="22" y2="11"></line></svg>
            <span>Add Vendor</span>
          </button>
        </div>
      </header>

      <!-- Vendor Performance Cards -->
      <section class="stats-grid">
        <div class="card stat-card" *ngFor="let stat of vendorSummary">
          <div class="stat-icon" [style.background]="stat.bg" [style.color]="stat.color" [innerHTML]="sanitize(stat.icon)"></div>
          <div class="stat-info">
            <span class="stat-label">{{ stat.label }}</span>
            <span class="stat-value">{{ stat.value }}</span>
          </div>
        </div>
      </section>

      <!-- Vendor Categories & Search -->
      <div class="card search-panel">
        <div class="search-group">
            <svg class="icon-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Filter vendors by name, category or contact person...">
        </div>
        <div class="tag-filters">
            <button *ngFor="let cat of categories" class="tag-btn" [class.active]="activeCategory === cat" (click)="setCategory(cat)">{{ cat }}</button>
        </div>
      </div>

      <!-- Vendor Cards Grid -->
      <div class="vendors-grid">
        <div class="card vendor-card" *ngFor="let v of filteredVendors">
          <div class="card-header">
            <div class="vendor-profile">
              <div class="initials">{{ v.name.charAt(0) }}</div>
              <div class="title-meta">
                <span class="name">{{ v.name }}</span>
                <span class="category">{{ v.category }}</span>
              </div>
            </div>
            <div class="status-indicator">
                <span class="status-dot" [ngClass]="v.status.toLowerCase().replace(' ', '-')"></span>
                <span class="status-text">{{ v.status }}</span>
            </div>
          </div>
          
          <div class="card-body">
            <div class="performance">
              <div class="rating">
                <span class="val">{{ v.rating }}.0</span>
                <div class="stars">
                    <svg class="star active" *ngFor="let i of [1,2,3,4,5]" [class.inactive]="i > v.rating" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                </div>
              </div>
              <div class="reliability">
                <span class="label">Reliability Index</span>
                <div class="track-bg"><div class="track-fill" [style.width.%]="v.reliability" [style.background]="getReliabilityColor(v.reliability)"></div></div>
                <span class="pct">{{ v.reliability }}%</span>
              </div>
            </div>
            
            <div class="contact-info">
              <div class="info-row">
                <svg class="icon-svg" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                <span>{{ v.contact }}</span>
              </div>
              <div class="info-row">
                <svg class="icon-svg" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                <span class="text-truncate">{{ v.email }}</span>
              </div>
            </div>
          </div>
          
          <div class="card-footer">
            <div class="footer-meta">
              <span class="label">Last Interaction</span>
              <span class="val">{{ v.lastOrder }}</span>
            </div>
            <button class="btn btn-secondary btn-icon" (click)="viewHistory(v)">
              <svg class="icon-svg" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .vendors-container { display: flex; flex-direction: column; gap: 32px; }

    .page-header {
      display: flex; justify-content: space-between; align-items: center;
      h1 { font-size: 32px; font-weight: 800; color: var(--text-main); letter-spacing: -1px; }
      p { color: var(--text-muted); font-size: 15px; margin-top: 4px; font-weight: 500; }
      .header-actions { display: flex; gap: 12px; }
    }

    /* Stats */
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
    .stat-card {
      padding: 24px; display: flex; align-items: center; gap: 20px;
      .stat-icon { width: 54px; height: 54px; border-radius: 14px; display: flex; align-items: center; justify-content: center; ::ng-deep svg { width: 24px; height: 24px; } }
      .stat-info { display: flex; flex-direction: column; gap: 4px; .stat-label { font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; } .stat-value { font-size: 24px; font-weight: 800; color: var(--text-main); } }
    }

    /* Search & Tags */
    .search-panel {
      padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 32px;
      .search-group {
          flex: 1; display: flex; align-items: center; gap: 12px; padding: 12px 18px; background: #fafbfc; border: 1px solid var(--border-strong); border-radius: 12px;
          svg { width: 18px; color: var(--text-muted); }
          input { background: none; border: none; outline: none; width: 100%; font-family: inherit; font-size: 14px; font-weight: 500; }
      }
      .tag-filters { display: flex; gap: 8px; }
      .tag-btn {
          padding: 8px 16px; border-radius: 10px; border: 1px solid var(--border-strong); background: #fff; font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer; transition: 0.2s;
          &.active { background: var(--primary); color: #fff; border-color: var(--primary); }
      }
    }

    /* Cards Grid */
    .vendors-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 24px; }
    .vendor-card {
      padding: 0; display: flex; flex-direction: column; overflow: hidden;
      .card-header {
          padding: 24px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-start;
          .vendor-profile {
              display: flex; gap: 16px; align-items: center;
              .initials { width: 48px; height: 48px; background: #f1f5f9; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 800; color: var(--primary); border: 2px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
              .title-meta { display: flex; flex-direction: column; .name { font-size: 16px; font-weight: 800; color: var(--text-main); } .category { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; } }
          }
          .status-indicator {
              display: flex; align-items: center; gap: 6px;
              .status-dot { width: 6px; height: 6px; border-radius: 50%; &.active { background: #22c55e; } &.on-hold { background: #f59e0b; } &.under-review { background: #ef4444; } }
              .status-text { font-size: 10px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); }
          }
      }

      .card-body {
          padding: 24px; display: flex; flex-direction: column; gap: 24px;
          .performance {
              display: flex; justify-content: space-between; align-items: center;
              .rating { display: flex; align-items: center; gap: 10px; .val { font-size: 20px; font-weight: 800; color: var(--text-main); } .stars { display: flex; gap: 2px; .star { width: 14px; color: #f59e0b; &.inactive { color: #e2e8f0; } } } }
              .reliability {
                  display: flex; flex-direction: column; gap: 4px; text-align: right; width: 120px;
                  .label { font-size: 10px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; }
                  .track-bg { height: 6px; background: #f1f5f9; border-radius: 3px; overflow: hidden; .track-fill { height: 100%; border-radius: 3px; } }
                  .pct { font-size: 12px; font-weight: 800; color: var(--text-main); }
              }
          }
          .contact-info {
              display: grid; gap: 12px; padding: 16px; background: #fafbfc; border-radius: 12px;
              .info-row { display: flex; align-items: center; gap: 10px; font-size: 13.5px; font-weight: 600; color: var(--text-sidebar); .icon-svg { width: 15px; color: var(--text-muted); } }
          }
      }

      .card-footer {
          padding: 16px 24px; background: #fafbfc; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;
          .footer-meta { display: flex; flex-direction: column; .label { font-size: 9px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; } .val { font-size: 13px; font-weight: 700; color: var(--text-main); } }
          .btn-icon { width: 34px; height: 34px; padding: 0; display: flex; align-items: center; justify-content: center; .icon-svg { width: 16px; } }
      }
    }
  `]
})
export class VendorsComponent implements OnInit {
    constructor(private sanitizer: DomSanitizer) { }

    sanitize(html: string): SafeHtml {
        return this.sanitizer.bypassSecurityTrustHtml(html);
    }

    vendors: Vendor[] = [
        { id: 'V-101', name: 'Apex Industrial Supplies', category: 'Raw Materials', rating: 5, reliability: 98, contact: 'Suresh Menon', email: 'suresh@apexind.in', lastOrder: '2 days ago', status: 'Active' },
        { id: 'V-102', name: 'Titan Logistics & Materials', category: 'Logistics', rating: 4, reliability: 92, contact: 'Priya Reddy', email: 'priya@titanlogs.co.in', lastOrder: '1 week ago', status: 'Active' },
        { id: 'V-103', name: 'Precision Components Ltd', category: 'Maintenance', rating: 4, reliability: 85, contact: 'Arjun Deshmukh', email: 'arjun@pcomponents.com', lastOrder: 'Yesterday', status: 'Active' },
        { id: 'V-104', name: 'Hindustan Steel Corp', category: 'Raw Materials', rating: 3, reliability: 65, contact: 'Rajiv Gandhi', email: 'procurement@hsteel.in', lastOrder: '3 weeks ago', status: 'Under Review' },
        { id: 'V-105', name: 'Skyline Solutions', category: 'Supplies', rating: 5, reliability: 95, contact: 'Anjali Sharma', email: 'anjali@skylinesol.com', lastOrder: '5 days ago', status: 'Active' },
        { id: 'V-106', name: 'Metro Heavy Haulage', category: 'Logistics', rating: 4, reliability: 40, contact: 'Kamal Nath', email: 'ops@metrohaul.in', lastOrder: '1 month ago', status: 'On Hold' }
    ];

    filteredVendors: Vendor[] = [];
    categories = ['All', 'Raw Materials', 'Logistics', 'Supplies', 'Maintenance'];
    activeCategory = 'All';
    searchQuery = '';

    vendorSummary = [
        { label: 'Strategic Partners', value: '42', color: '#4f46e5', bg: '#eef2ff', icon: '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>' },
        { label: 'Avg Reliability', value: '94.2%', color: '#059669', bg: '#ecfdf5', icon: '<svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>' },
        { label: 'Procurement Cycle', value: '4.8d', color: '#d97706', bg: '#fffbeb', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' }
    ];

    ngOnInit() {
        this.applyFilters();
    }

    applyFilters() {
        this.filteredVendors = this.vendors.filter(v => {
            const matchesSearch = v.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                v.contact.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                v.email.toLowerCase().includes(this.searchQuery.toLowerCase());
            const matchesCat = this.activeCategory === 'All' || v.category === this.activeCategory;
            return matchesSearch && matchesCat;
        });
    }

    setCategory(cat: string) {
        this.activeCategory = cat;
        this.applyFilters();
    }

    getReliabilityColor(pct: number): string {
        if (pct > 90) return '#22c55e';
        if (pct > 70) return '#f59e0b';
        return '#ef4444';
    }

    viewHistory(v: Vendor) {
        alert(`Loading historical procurement data for ${v.name}... Generating supplier scorecard.`);
    }

    onCompare() {
        alert('Launching vendor comparison engine... Analyzing lead times and quality cohorts.');
    }

    openVendorModal() {
        alert('Vendor Onboarding Wizard: Registering new supply chain affiliate.');
    }
}
