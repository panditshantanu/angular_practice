export interface Meeting {
  id: number;
  issuerId: number;
  type: string;
  cutOffDate: Date;
  meetingDate: Date;
  status: string;
  location: string;
  reviewedBy: string;
  reviewedOn: Date;
  notes: string;
  attachments: string[];
}
