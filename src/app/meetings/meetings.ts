import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AgGridModule } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { Meetings, Meeting, Proposal } from '../meetings';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-meetings',
  imports: [CommonModule, AgGridModule, FormsModule, RouterModule],
  templateUrl: './meetings.html',
  styleUrl: './meetings.css'
})
export class MeetingsComponent implements OnInit, OnDestroy {
  meetings: Meeting[] = [];
  selectedMeeting: Meeting | null = null;
  showPanel = false;
  currentTab = 'notes';
  isEditing = false;
  isResizing = false;
  startX = 0;
  startWidth = 0;
  noteTypes = ['Pre-Meeting', 'During Meeting', 'Post-Meeting'];
  selectedNoteType = 'Pre-Meeting';
  private subscription: Subscription = new Subscription();
  
  // Proposals properties
  def14aDocument: any = null;
  expandedProposal: number | null = null;
  isResizingProposals = false;
  proposalsPanelWidth = 50; // percentage
  
  // Status overview properties
  statusMetrics = {
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    completionPercentage: 0
  };
  isStatusCollapsed = false;
  gridOptions: any = {
    rowSelection: 'single',
    autoSizeStrategy: {
      type: 'fitGridWidth',
      defaultMinWidth: 100,
      defaultMaxWidth: 300
    },
    onSelectionChanged: (params: any) => {
      const selectedRows = params.api.getSelectedRows();
      if (selectedRows.length > 0) {
        this.selectedMeeting = selectedRows[0];
      } else {
        this.showPanel = false;
        this.selectedMeeting = null;
      }
    }
  };
  columnDefs: ColDef[] = [
    {
      field: 'actions',
      headerName: '',
      sortable: false,
      filter: false,
      width: 60,
      pinned: 'right',
      cellRenderer: (params: any) => {
        const meetingId = params.data?.id;
        const company = params.data?.companyName || 'Unknown';
        return `
          <div class="action-icons">
            <span class="action-icon" onclick="window.open('/proposals/${meetingId}', '_blank')" title="Review Proposals">👁️</span>
            <span class="action-icon" onclick="window.open('/directors?company=${encodeURIComponent(company)}', '_blank')" title="View Directors">👥</span>
          </div>
        `;
      }
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      sortable: true, 
      filter: true, 
      width: 120,
      cellRenderer: (params: any) => {
        const status = params.value;
        let icon = '';
        let color = '';
        
        switch(status) {
          case 'Completed':
            icon = '🟢';
            color = '#28a745';
            break;
          case 'Pending Review':
            icon = '🟡';
            color = '#ffc107';
            break;
          case 'Ballots Received':
            icon = '🔵';
            color = '#007bff';
            break;
          case 'Voting Open':
            icon = '🟠';
            color = '#fd7e14';
            break;
          default:
            icon = '⚪';
            color = '#6c757d';
        }
        
        return `<div style="display: flex; align-items: center; gap: 6px;">
                  <span style="font-size: 1.2em;">${icon}</span>
                  <span style="color: ${color}; font-weight: 500;">${status}</span>
                </div>`;
      }
    },
    { field: 'companyName', headerName: 'Company Name', sortable: true, filter: true, minWidth: 200, flex: 2 },
    { field: 'ticker', headerName: 'Ticker', sortable: true, filter: true, width: 80 },
    { field: 'type', headerName: 'Meeting Type', sortable: true, filter: true, minWidth: 120, flex: 1 },
    { field: 'cutOffDate', headerName: 'Cut-Off Date', sortable: true, filter: true, minWidth: 120, flex: 1 },
    { field: 'meetingDate', headerName: 'Meeting Date', sortable: true, filter: true, sort: 'asc', minWidth: 120, flex: 1 },
    { field: 'location', headerName: 'Location', sortable: true, filter: true, minWidth: 150, flex: 1 },
    { field: 'reviewedBy', headerName: 'Reviewed By', sortable: true, filter: true, minWidth: 120, flex: 1 },
    { field: 'reviewedOn', headerName: 'Reviewed On', sortable: true, filter: true, minWidth: 120, flex: 1 },
    { field: 'proposalsCount', headerName: '# Proposals', sortable: true, filter: true, width: 100 },
    { field: 'boardProposals', headerName: '# Board Proposals', sortable: true, filter: true, width: 120 },
    { field: 'shareholderProposals', headerName: '# Shareholder Proposals', sortable: true, filter: true, width: 140 },
    {
      field: 'documents',
      headerName: 'Files',
      sortable: false,
      filter: false,
      width: 120,
      cellRenderer: (params: any) => {
        const documents = params.data?.documents || [];
        const attachments = params.data?.attachments || [];
        const docCount = documents.length;
        const attachCount = attachments.length;

        let html = '<div style="display: flex; flex-direction: column; gap: 2px; font-size: 0.8em;">';

        if (docCount > 0) {
          html += `<div style="display: flex; align-items: center; gap: 4px;">
                    <span style="font-size: 1em;">📄</span>
                    <span style="font-weight: 500; color: #007bff;">${docCount} docs</span>
                  </div>`;
        }

        if (attachCount > 0) {
          html += `<div style="display: flex; align-items: center; gap: 4px;">
                    <span style="font-size: 1em;">📎</span>
                    <span style="font-weight: 500; color: #28a745;">${attachCount} files</span>
                  </div>`;
        }

        if (docCount === 0 && attachCount === 0) {
          html += '<span style="color: #6c757d;">—</span>';
        }

        html += '</div>';
        return html;
      }
    }
  ];

  constructor(private meetingsService: Meetings, private router: Router) {}

  ngOnInit(): void {
    // Subscribe to meetings data
    this.subscription.add(
      this.meetingsService.getMeetingsObservable().subscribe(meetings => {
        const currentYear = new Date().getFullYear();
        this.meetings = meetings.filter(m => new Date(m.meetingDate).getFullYear() === currentYear);
        this.calculateStatusMetrics();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  calculateStatusMetrics(): void {
    this.statusMetrics.total = this.meetings.length;
    this.statusMetrics.completed = this.meetings.filter(m => m.status === 'Completed').length;
    this.statusMetrics.pending = this.meetings.filter(m => m.status === 'Pending Review').length;
    this.statusMetrics.overdue = this.meetings.filter(m => this.isMeetingOverdue(m)).length;
    this.statusMetrics.completionPercentage = this.statusMetrics.total > 0 
      ? Math.round((this.statusMetrics.completed / this.statusMetrics.total) * 100) 
      : 0;
  }

  isMeetingOverdue(meeting: Meeting): boolean {
    const today = new Date();
    const meetingDate = new Date(meeting.meetingDate);
    const cutOffDate = new Date(meeting.cutOffDate);
    
    // Consider overdue if past cutoff date and not completed
    return (cutOffDate < today || meetingDate < today) && meeting.status !== 'Completed';
  }

  refreshStatusMetrics(): void {
    this.calculateStatusMetrics();
  }

  viewNotes(id: number): void {
    this.selectedMeeting = this.meetings.find(m => m.id === id) || null;
    this.showPanel = true;
  }

  closePanel(): void {
    this.showPanel = false;
    this.selectedMeeting = null;
    this.isEditing = false;
    this.currentTab = 'notes';
  }

  toggleStatusSection(): void {
    this.isStatusCollapsed = !this.isStatusCollapsed;
  }

  downloadDocument(doc: any): void {
    // In a real app, this would trigger the actual download
    console.log('Downloading document:', doc.name);
    // Simulate download by opening in new tab (for demo purposes)
    if (doc.url) {
      window.open(doc.url, '_blank');
    } else {
      alert(`Downloading ${doc.name}...`);
    }
  }

  previewDocument(doc: any): void {
    // In a real app, this would open a preview modal or viewer
    console.log('Previewing document:', doc.name);
    alert(`Previewing ${doc.name}\n\nType: ${doc.type}\nSize: ${this.formatFileSize(doc.size)}\nStatus: ${doc.status}`);
  }

  downloadAllDocuments(): void {
    if (!this.selectedMeeting?.documents?.length) return;

    console.log('Downloading all documents for meeting:', this.selectedMeeting.id);
    alert(`Downloading ${this.selectedMeeting.documents.length} documents...`);

    // In a real app, this would create a zip file or trigger multiple downloads
    this.selectedMeeting.documents.forEach(doc => {
      setTimeout(() => this.downloadDocument(doc), Math.random() * 1000);
    });
  }

  getDocumentIcon(type: string): string {
    switch (type.toLowerCase()) {
      case 'pdf':
        return 'document-icon pdf-icon';
      case 'excel':
      case 'xlsx':
        return 'document-icon excel-icon';
      case 'word':
      case 'docx':
        return 'document-icon word-icon';
      case 'powerpoint':
      case 'pptx':
        return 'document-icon powerpoint-icon';
      default:
        return 'document-icon default-icon';
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  uploadAttachment(): void {
    // In a real app, this would open a file picker
    const fileName = prompt('Enter attachment filename:');
    if (fileName && this.selectedMeeting) {
      if (!this.selectedMeeting.attachments) {
        this.selectedMeeting.attachments = [];
      }
      this.selectedMeeting.attachments.push(fileName);
      console.log('Attachment uploaded:', fileName);
    }
  }

  downloadAttachment(attachment: string): void {
    console.log('Downloading attachment:', attachment);
    alert(`Downloading ${attachment}...`);
  }

  deleteAttachment(index: number): void {
    if (this.selectedMeeting && confirm('Are you sure you want to delete this attachment?')) {
      this.selectedMeeting.attachments.splice(index, 1);
      console.log('Attachment deleted at index:', index);
    }
  }

  onNotesInput(event: any): void {
    if (this.selectedMeeting) {
      this.selectedMeeting.notes = event.target.value;
    }
  }

  saveNotes(): void {
    // In a real app, save to backend
    this.isEditing = false;
    console.log('Notes saved:', this.selectedMeeting?.notes);
  }

  startResize(event: MouseEvent): void {
    this.isResizing = true;
    this.startX = event.clientX;
    this.startWidth = 400; // initial width
    event.preventDefault();
  }

  startProposalsResize(event: MouseEvent): void {
    this.isResizingProposals = true;
    this.startX = event.clientX;
    event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isResizing) {
      const deltaX = event.clientX - this.startX;
      const newWidth = Math.max(200, Math.min(600, this.startWidth - deltaX));
      // Update the width dynamically
      const panel = document.querySelector('.notes-panel') as HTMLElement;
      if (panel) {
        panel.style.flex = `0 0 ${newWidth}px`;
      }
    } else if (this.isResizingProposals) {
      const container = document.querySelector('.proposals-split-screen') as HTMLElement;
      if (container) {
        const containerRect = container.getBoundingClientRect();
        const deltaX = event.clientX - this.startX;
        const newWidthPercent = Math.max(20, Math.min(80, this.proposalsPanelWidth + (deltaX / containerRect.width) * 100));
        this.proposalsPanelWidth = newWidthPercent;
        this.updateProposalsPanelWidth();
      }
    }
  }

  @HostListener('document:mouseup', ['$event'])
  onMouseUp(event: MouseEvent): void {
    this.isResizing = false;
    this.isResizingProposals = false;
  }

  updateProposalsPanelWidth(): void {
    const documentPanel = document.querySelector('.document-panel') as HTMLElement;
    const proposalsPanel = document.querySelector('.proposals-panel') as HTMLElement;
    if (documentPanel && proposalsPanel) {
      const leftPercent = 100 - this.proposalsPanelWidth;
      documentPanel.style.flex = `${leftPercent}%`;
      proposalsPanel.style.flex = `${this.proposalsPanelWidth}%`;
    }
  }

  getDef14aDocument(): any {
    if (!this.selectedMeeting?.documents) return null;
    return this.selectedMeeting.documents.find(doc => doc.name.toLowerCase().includes('proxy-statement') || doc.name.toLowerCase().includes('def14a'));
  }

  toggleProposal(proposalId: number): void {
    this.expandedProposal = this.expandedProposal === proposalId ? null : proposalId;
  }

  togglePanel(): void {
    this.showPanel = !this.showPanel;
  }

  navigateToDirectors(): void {
    this.router.navigate(['/directors']);
  }
}
