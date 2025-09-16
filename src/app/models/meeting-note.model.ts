export interface MeetingNote {
  id: number;
  meetingId: number;
  noteType: string;
  content: string;
  createdBy: string;
  createdOn: Date;
  updatedOn: Date;
  attachments: string[];
}
