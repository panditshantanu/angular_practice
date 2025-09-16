import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Meetings, Meeting, Proposal } from '../meetings';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-proposals',
  imports: [CommonModule, FormsModule],
  templateUrl: './proposals.html',
  styleUrl: './proposals.css'
})
export class ProposalsComponent implements OnInit, OnDestroy {
  meeting: Meeting | null = null;
  def14aDocument: any = null;
  expandedProposal: number | null = null;
  safePdfUrl: SafeResourceUrl | null = null;
  isResizing = false;
  startX = 0;
  leftPanelWidth = 50; // percentage
  private subscription: Subscription = new Subscription();

  // Edit functionality properties
  editingFields: { [key: string]: boolean } = {};
  editValues: { [key: number]: any } = {};

  // Search and filter properties
  searchTerm: string = '';
  typeFilter: string = '';
  recommendationFilter: string = '';
  filteredProposals: any[] = [];

  // Progressive disclosure properties
  expandedRationales: { [key: number]: { [key: string]: boolean } } = {};

  // Loading states
  isLoading: boolean = false;
  showConfirmationDialog: boolean = false;
  confirmationAction: (() => void) | null = null;
  confirmationMessage: string = '';

  // Voting properties
  votes: { [key: number]: string } = {};

  constructor(
    private route: ActivatedRoute,
    private meetingsService: Meetings,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    // Set the safe PDF URL once during initialization
    this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl('/chevron.pdf');

    // Subscribe to meetings data
    this.subscription.add(
      this.meetingsService.getMeetingsObservable().subscribe(meetings => {
        const meetingId = this.route.snapshot.params['id'];
        if (meetingId && meetings.length > 0) {
          this.meeting = meetings.find(m => m.id === +meetingId) || null;
          this.def14aDocument = this.getDef14aDocument();

          // Auto-expand controversial proposals (AGAINST recommendations)
          if (this.meeting?.proposals) {
            const controversialIndex = this.meeting.proposals.findIndex(p =>
              p.BoardRecommendation.toLowerCase().includes('against')
            );
            if (controversialIndex !== -1) {
              this.expandedProposal = controversialIndex;
            }
            
            // Initialize expanded rationales structure for each proposal
            this.meeting.proposals.forEach((_, index) => {
              if (!this.expandedRationales[index]) {
                this.expandedRationales[index] = {};
              }
            });
            
            // Initialize filtered proposals
            this.filteredProposals = [...this.meeting.proposals];
          }
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  getDef14aDocument(): any {
    if (!this.meeting?.documents) return null;
    return this.meeting.documents.find(doc => doc.name.toLowerCase().includes('proxy-statement') || doc.name.toLowerCase().includes('def14a'));
  }

  toggleProposal(proposalIndex: number): void {
    this.expandedProposal = this.expandedProposal === proposalIndex ? null : proposalIndex;
  }

  getRecommendationClass(recommendation: string): string {
    if (recommendation.toLowerCase().includes('for')) {
      return 'for';
    } else if (recommendation.toLowerCase().includes('against')) {
      return 'against';
    } else {
      return 'abstain';
    }
  }

  getRecommendationIcon(recommendation: string): string {
    if (recommendation.toLowerCase().includes('for')) {
      return '✓';
    } else if (recommendation.toLowerCase().includes('against')) {
      return '✗';
    } else {
      return '○';
    }
  }

  isControversialProposal(proposal: any): boolean {
    return proposal.BoardRecommendation.toLowerCase().includes('against');
  }

  getCleanTitle(title: string, type: string): string {
    if (!title) return '';

    if (type === 'Stockholder Proposal') {
      const lowerTitle = title.toLowerCase().trim();

      // Handle specific cases with exact string replacement
      if (lowerTitle.startsWith('shareholder proposal for ')) {
        return title.substring('shareholder proposal for '.length).trim();
      }
      if (lowerTitle.startsWith('proposal for ')) {
        return title.substring('proposal for '.length).trim();
      }
      if (lowerTitle.startsWith('request for ')) {
        return title.substring('request for '.length).trim();
      }

      // Keep descriptive titles as-is
      if (lowerTitle.startsWith('report on ')) {
        return title;
      }
    }

    // For board proposals and other cases, return the original title
    return title;
  }

  startResize(event: MouseEvent): void {
    this.isResizing = true;
    this.startX = event.clientX;
    event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isResizing) {
      const container = document.querySelector('.proposals-container') as HTMLElement;
      if (container) {
        const containerRect = container.getBoundingClientRect();
        const deltaX = event.clientX - this.startX;
        const newWidthPercent = Math.max(20, Math.min(80, this.leftPanelWidth + (deltaX / containerRect.width) * 100));
        this.leftPanelWidth = newWidthPercent;
        this.updatePanelWidths();
      }
    }
  }

  @HostListener('document:mouseup', ['$event'])
  onMouseUp(event: MouseEvent): void {
    this.isResizing = false;
  }

  downloadDocument(doc: any): void {
    if (doc?.url) {
      window.open(doc.url, '_blank');
    } else {
      alert(`Downloading ${doc?.name || 'document'}...`);
    }
  }

  openDirectors(): void {
    if (this.meeting?.companyName) {
      const companyName = encodeURIComponent(this.meeting.companyName);
      window.open(`/directors?company=${companyName}`, '_blank');
    }
  }

  updatePanelWidths(): void {
    const leftPanel = document.querySelector('.document-panel') as HTMLElement;
    const rightPanel = document.querySelector('.proposals-panel') as HTMLElement;
    if (leftPanel && rightPanel) {
      leftPanel.style.flex = `${this.leftPanelWidth}%`;
      rightPanel.style.flex = `${100 - this.leftPanelWidth}%`;
    }
  }

  // Edit functionality methods
  isEditingField(proposalIndex: number, field: string): boolean {
    return this.editingFields[`${proposalIndex}-${field}`] || false;
  }

  startEdit(proposalIndex: number, field: string): void {
    const key = `${proposalIndex}-${field}`;
    this.editingFields[key] = true;

    // Initialize edit values if not exists
    if (!this.editValues[proposalIndex]) {
      this.editValues[proposalIndex] = {};
    }

    // Copy current values to edit values
    const proposal = this.meeting?.proposals?.[proposalIndex];
    if (proposal) {
      this.editValues[proposalIndex] = {
        summary: proposal.Summary,
        proponent: proposal.ProponentName,
        proponentRationale: proposal.ProponentRationale,
        boardRationale: proposal.BoardRationale,
        boardRecommendation: proposal.BoardRecommendation
      };
    }
  }

  saveField(proposalIndex: number, field: string): void {
    const key = `${proposalIndex}-${field}`;
    const proposal = this.meeting?.proposals?.[proposalIndex];

    if (proposal && this.editValues[proposalIndex]) {
      // Update the proposal with the edited value
      switch (field) {
        case 'summary':
          proposal.Summary = this.editValues[proposalIndex].summary;
          break;
        case 'proponent':
          proposal.ProponentName = this.editValues[proposalIndex].proponent;
          break;
        case 'proponentRationale':
          proposal.ProponentRationale = this.editValues[proposalIndex].proponentRationale;
          break;
        case 'boardRationale':
          proposal.BoardRationale = this.editValues[proposalIndex].boardRationale;
          break;
        case 'boardRecommendation':
          proposal.BoardRecommendation = this.editValues[proposalIndex].boardRecommendation;
          break;
      }

      // Update the meetings service data
      this.meetingsService.updateProposal(this.meeting!.id, proposalIndex, proposal);

      // Exit edit mode
      this.editingFields[key] = false;
    }
  }

  cancelEdit(proposalIndex: number, field: string): void {
    const key = `${proposalIndex}-${field}`;
    this.editingFields[key] = false;
  }

  // Progressive disclosure methods
  shouldShowReadMore(text: string): boolean {
    return !!(text && text.length > 150);
  }

  toggleRationale(proposalIndex: number, field: string): void {
    if (!this.expandedRationales[proposalIndex]) {
      this.expandedRationales[proposalIndex] = {};
    }
    this.expandedRationales[proposalIndex][field] = !this.expandedRationales[proposalIndex][field];
  }

  // Confirmation dialog methods
  confirmSave(proposalIndex: number, field: string): void {
    this.confirmationMessage = `Are you sure you want to save changes to ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}?`;
    this.confirmationAction = () => this.saveField(proposalIndex, field);
    this.showConfirmationDialog = true;
  }

  confirmCancel(proposalIndex: number, field: string): void {
    this.confirmationMessage = `Are you sure you want to cancel? Any unsaved changes will be lost.`;
    this.confirmationAction = () => this.cancelEdit(proposalIndex, field);
    this.showConfirmationDialog = true;
  }

  executeConfirmation(): void {
    if (this.confirmationAction) {
      this.confirmationAction();
    }
    this.closeConfirmation();
  }

  closeConfirmation(): void {
    this.showConfirmationDialog = false;
    this.confirmationAction = null;
    this.confirmationMessage = '';
  }

  // Search and filter methods
  onSearchChange(): void {
    this.applyFilters();
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    if (!this.meeting?.proposals) {
      this.filteredProposals = [];
      return;
    }

    let filtered = [...this.meeting.proposals];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(proposal =>
        proposal.Title.toLowerCase().includes(searchLower) ||
        proposal.Summary.toLowerCase().includes(searchLower) ||
        proposal.ProponentName.toLowerCase().includes(searchLower) ||
        proposal.ProponentRationale.toLowerCase().includes(searchLower) ||
        proposal.BoardRationale.toLowerCase().includes(searchLower)
      );
    }

    // Apply type filter
    if (this.typeFilter) {
      filtered = filtered.filter(proposal => proposal.Type === this.typeFilter);
    }

    // Apply recommendation filter
    if (this.recommendationFilter) {
      filtered = filtered.filter(proposal => proposal.BoardRecommendation === this.recommendationFilter);
    }

    this.filteredProposals = filtered;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.typeFilter = '';
    this.recommendationFilter = '';
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.typeFilter || this.recommendationFilter);
  }

  // Voting methods
  castVote(proposalIndex: number, vote: string): void {
    this.votes[proposalIndex] = vote;
    
    // Update the proposal with the vote
    const proposal = this.meeting?.proposals?.[proposalIndex];
    if (proposal) {
      proposal.userVote = vote;
      this.meetingsService.updateProposal(this.meeting!.id, proposalIndex, proposal);
    }
  }

  getCurrentVote(proposalIndex: number): string | null {
    return this.votes[proposalIndex] || null;
  }

  getVoteClass(vote: string): string {
    switch (vote.toLowerCase()) {
      case 'for': return 'vote-for';
      case 'against': return 'vote-against';
      case 'abstain': return 'vote-abstain';
      case 'review': return 'vote-review';
      default: return '';
    }
  }

  getVoteIcon(vote: string): string {
    switch (vote.toLowerCase()) {
      case 'for': return '✅';
      case 'against': return '❌';
      case 'abstain': return '⚪';
      case 'review': return '👁️';
      default: return '';
    }
  }
}
