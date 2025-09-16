import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IssuerService } from './issuer.service';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Document {
  id: number;
  name: string;
  type: string;
  size: number; // in bytes
  uploadedDate: Date;
  status: 'new' | 'reviewed' | 'archived';
  url?: string; // for download
}

export interface Proposal {
  Title: string;
  Type: 'Board Proposal' | 'Stockholder Proposal';
  Summary: string;
  ProponentName: string;
  ProponentRationale: string;
  BoardRationale: string;
  RawText: string;
  BoardRecommendation: string;
  ExtractedDate: string;
  userVote?: string; // User's voting decision
}

export interface Meeting {
  id: number;
  issuerId: number;
  companyName: string;
  ticker: string;
  type: string;
  cutOffDate: Date;
  meetingDate: Date;
  status: string;
  location: string;
  reviewedBy: string;
  reviewedOn: Date;
  notes: string;
  attachments: string[];
  documents: Document[];
  proposalsCount: number;
  boardProposals: number;
  shareholderProposals: number;
  proposals: Proposal[];
}

@Injectable({
  providedIn: 'root'
})
export class Meetings {
  private meetings: Meeting[] = [];
  private chevronProposals: Proposal[] = [];
  private meetingsSubject = new BehaviorSubject<Meeting[]>([]);
  public meetings$ = this.meetingsSubject.asObservable();

  constructor(
    private issuerService: IssuerService,
    private http: HttpClient
  ) {
    this.initializeData();
  }

  private async initializeData(): Promise<void> {
    await this.loadChevronProposalsFromFile();
    this.meetings = this.generateDummyMeetings();
    this.meetingsSubject.next(this.meetings);
  }

  private async loadChevronProposalsFromFile(): Promise<void> {
    try {
      this.chevronProposals = await this.http.get<Proposal[]>('/chevron_proposals.json').toPromise() || [];
      console.log('Loaded Chevron proposals from file:', this.chevronProposals.length);
    } catch (error) {
      console.error('Error loading Chevron proposals from file:', error);
      // Fallback to empty array if file loading fails
      this.chevronProposals = [];
    }
  }

  private generateDummyMeetings(): Meeting[] {
    const issuers = this.issuerService.getIssuers();
    const types = ['Annual General Meeting', 'Special Meeting', 'Extraordinary General Meeting'];
    const statuses = ['Ballots Received', 'Voting Open', 'Completed', 'Pending Review'];
    const meetings: Meeting[] = [];

    // Generate one meeting per issuer for 2025
    issuers.forEach((issuer, index) => {
      const type = types[Math.floor(Math.random() * types.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      // Spread meetings throughout 2025
      const month = Math.floor((index / issuers.length) * 12); // Distribute across months
      const day = Math.floor(Math.random() * 28) + 1;
      const meetingDate = new Date(2025, month, day);
      const cutOffDate = new Date(meetingDate.getTime() - (Math.floor(Math.random() * 21) + 7) * 24 * 60 * 60 * 1000);
      const proposalsCount = 7; // Chevron sample proposals count
      const boardProposals = 3; // Number of board proposals in Chevron sample
      const shareholderProposals = 4; // Number of shareholder proposals in Chevron sample

      const reviewedOn = new Date(meetingDate.getTime() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000);

      meetings.push({
        id: index + 1,
        issuerId: issuer.id,
        companyName: issuer.name,
        ticker: issuer.ticker,
        type: type,
        cutOffDate,
        meetingDate,
        status,
        location: Math.random() > 0.5 ? 'Virtual' : 'In-Person',
        reviewedBy: 'User' + (Math.floor(Math.random() * 5) + 1),
        reviewedOn,
        notes: `Review notes for ${issuer.name} (${issuer.ticker}) meeting. Key points: Discussed executive compensation, board elections, and shareholder proposals. Recommendations: Approve director nominees, review pay structure. Additional observations: Strong governance practices noted, potential concerns with item 3. Reviewed by analyst on ${reviewedOn.toDateString()}. 

        Detailed Analysis: The meeting covered several critical topics including the approval of the annual financial statements, the election of board members, and the ratification of the auditor. Executive compensation was a major point of discussion, with shareholders expressing concerns about the alignment of pay with performance metrics. The board recommended approval of the compensation package, citing competitive market rates and long-term incentive structures. Shareholder proposals included requests for greater diversity on the board and enhanced climate risk disclosures. The company responded positively to these proposals, committing to review and implement changes where feasible. Governance practices were praised for transparency, but there were suggestions for more frequent shareholder engagement. Overall, the meeting proceeded smoothly with high attendance and constructive dialogue. Follow-up actions include monitoring the implementation of approved proposals and preparing for the next annual meeting. Additional notes: Reviewed SEC filings for compliance, noted strong internal controls, and recommended continued focus on ESG initiatives.`,

        attachments: this.generateAttachments(index + 1),
        documents: this.generateDocuments(index + 1),
        proposalsCount,
        boardProposals,
        shareholderProposals,
        proposals: this.chevronProposals
      });
    });

    return meetings.sort((a, b) => new Date(a.meetingDate).getTime() - new Date(b.meetingDate).getTime());
  }

  private generateDocuments(meetingId: number): Document[] {
    const documentTypes = [
      { name: 'proxy-statement.pdf', type: 'PDF' },
      { name: 'meeting-agenda.pdf', type: 'PDF' },
      { name: 'voting-instructions.pdf', type: 'PDF' },
      { name: 'financial-statements.xlsx', type: 'Excel' },
      { name: 'board-presentations.pptx', type: 'PowerPoint' },
      { name: 'shareholder-proposals.pdf', type: 'PDF' },
      { name: 'meeting-minutes.docx', type: 'Word' }
    ];

    const statuses: ('new' | 'reviewed' | 'archived')[] = ['new', 'reviewed', 'archived'];
    const documents: Document[] = [];
    const numDocs = Math.floor(Math.random() * 4) + 1; // 1-4 documents per meeting

    for (let i = 0; i < numDocs; i++) {
      const docType = documentTypes[Math.floor(Math.random() * documentTypes.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const uploadedDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000); // Last 30 days
      const size = Math.floor(Math.random() * 10) + 1; // 1-10 MB

      documents.push({
        id: meetingId * 100 + i,
        name: docType.name,
        type: docType.type,
        size: size * 1024 * 1024, // Convert to bytes
        uploadedDate,
        status,
        url: `https://example.com/download/${meetingId}/${i}`
      });
    }

    return documents;
  }

  private generateAttachments(meetingId: number): string[] {
    const attachmentTypes = [
      'meeting-notes.docx',
      'additional-research.pdf',
      'shareholder-letter.pdf',
      'presentation-slides.pptx',
      'follow-up-action-items.xlsx',
      'regulatory-comments.pdf',
      'board-materials.zip',
      'analyst-report.pdf'
    ];

    const attachments: string[] = [];
    const numAttachments = Math.floor(Math.random() * 3); // 0-2 attachments per meeting

    for (let i = 0; i < numAttachments; i++) {
      const attachment = attachmentTypes[Math.floor(Math.random() * attachmentTypes.length)];
      attachments.push(attachment);
    }

    return attachments;
  }

  private generateProposals(meetingId: number, boardCount: number, shareholderCount: number): Proposal[] {
    const proposals: Proposal[] = [];
    const boardTitles = [
      'Election of Directors',
      'Ratification of Auditors',
      'Approval of Executive Compensation',
      'Amendment to Articles of Incorporation',
      'Approval of Stock Option Plan'
    ];
    const shareholderTitles = [
      'Shareholder Proposal for Board Diversity',
      'Proposal for Climate Risk Disclosure',
      'Request for Political Spending Report',
      'Proposal for Independent Board Chair',
      'Shareholder Proposal for Executive Pay Ratio Disclosure'
    ];
    const recommendations: ('For' | 'Against' | 'Abstain')[] = ['For', 'Against', 'Abstain'];

    for (let i = 0; i < boardCount; i++) {
      proposals.push({
        Title: boardTitles[Math.floor(Math.random() * boardTitles.length)],
        Type: 'Board Proposal',
        Summary: `Board proposal ${i + 1} for meeting ${meetingId}. This proposal involves key corporate governance matters and strategic decisions for the company's future direction.`,
        ProponentName: 'Board of Directors',
        ProponentRationale: 'The Board believes this proposal is in the best interests of the company and its shareholders, providing necessary authority and governance structure.',
        BoardRationale: 'This proposal supports the company\'s long-term strategic objectives and enhances shareholder value through improved governance and operational efficiency.',
        RawText: `Board Proposal ${i + 1}\nThis proposal addresses key corporate governance and strategic matters for the company. The Board recommends approval as it aligns with best practices and supports long-term shareholder value.\n\nVote for`,
        BoardRecommendation: 'Vote for',
        ExtractedDate: new Date().toISOString().split('T')[0]
      });
    }

    for (let i = 0; i < shareholderCount; i++) {
      proposals.push({
        Title: shareholderTitles[Math.floor(Math.random() * shareholderTitles.length)],
        Type: 'Stockholder Proposal',
        Summary: `Shareholder proposal ${i + 1} for meeting ${meetingId}. This proposal addresses shareholder concerns and seeks improvements in corporate governance and transparency.`,
        ProponentName: 'Shareholder(s)',
        ProponentRationale: 'Shareholders believe this proposal will enhance corporate governance, transparency, and accountability, ultimately benefiting all investors.',
        BoardRationale: 'While the Board appreciates shareholder input, it believes existing practices already adequately address the concerns raised in this proposal.',
        RawText: `Shareholder Proposal ${i + 1}\nThis proposal seeks to improve corporate governance and transparency. Shareholders believe these changes will better align company practices with investor interests.\n\nVote against`,
        BoardRecommendation: 'Vote against',
        ExtractedDate: new Date().toISOString().split('T')[0]
      });
    }

    return proposals;
  }

  getMeetings(): Meeting[] {
    return this.meetingsSubject.value;
  }

  getMeetingsObservable(): Observable<Meeting[]> {
    return this.meetings$;
  }

  getChevronProposals(): Proposal[] {
    return this.chevronProposals;
  }

  updateProposal(meetingId: number, proposalIndex: number, updatedProposal: Proposal): void {
    const meetingIndex = this.meetings.findIndex(m => m.id === meetingId);
    if (meetingIndex !== -1 && this.meetings[meetingIndex].proposals[proposalIndex]) {
      this.meetings[meetingIndex].proposals[proposalIndex] = updatedProposal;
      this.meetingsSubject.next([...this.meetings]);
      console.log('Proposal updated:', updatedProposal);
    }
  }
}
