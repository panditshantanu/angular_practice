# Final Entity Structures for Proxy Voting Dashboard

## Overview
This document outlines the final data model entities for the proxy voting application, designed for an asset management firm. It includes fields, purposes, and relationships to support automation (e.g., AI extraction from SEC filings).

## Entities

### 1. Issuer (Company/Entity Being Voted On)
- **Purpose**: Core company details for SEC integration and grouping.
- **Fields**:
  - Id (number, primary key)
  - Name (string)
  - Ticker (string)
  - Sector (string)
  - Website (string)
  - MarketCap (number)
  - CIK (string, SEC identifier)
  - Exchange (string)
  - Industry (string)
- **Relationships**: One-to-many with Meetings.

### 2. Meeting (Shareholder Meeting Event)
- **Purpose**: Tracks meeting details, status, and review process.
- **Fields**:
  - Id (number, primary key)
  - IssuerId (number, foreign key to Issuer)
  - CompanyName (string, for display)
  - Ticker (string, for display)
  - Type (string, e.g., "Annual")
  - CutOffDate (date)
  - MeetingDate (date)
  - Status (string, e.g., "Pending Review")
  - Location (string)
  - ReviewedBy (string)
  - ReviewedOn (date)
  - Notes (string)
  - Attachments (array of strings)
- **Relationships**: Many-to-one with Issuer; one-to-many with Proposals, Documents, MeetingNotes.

### 3. MeetingNote (Detailed Notes/Transcripts for Meetings)
- **Purpose**: Flexible, versioned notes for meetings.
- **Fields**:
  - Id (number, primary key)
  - MeetingId (number, foreign key to Meeting)
  - NoteType (string, e.g., "Pre-Meeting")
  - Content (string)
  - CreatedBy (string)
  - CreatedOn (date)
  - UpdatedOn (date)
  - Attachments (array of strings)
- **Relationships**: Many-to-one with Meeting.

### 4. Document (SEC Filings and Related Files)
- **Purpose**: Links to filings for proposal extraction.
- **Fields**:
  - Id (number, primary key)
  - MeetingId (number, foreign key to Meeting)
  - Type (string, e.g., "DEF 14A")
  - FilingDate (date)
  - Url (string)
  - Status (string, optional, e.g., "Downloaded")
- **Relationships**: Many-to-one with Meeting; one-to-many with Proposals.

### 5. Proposal (Voting Items Extracted from Documents)
- **Purpose**: AI-extracted proposals from filings for review and voting.
- **Fields**:
  - Id (number, primary key)
  - MeetingId (number, foreign key to Meeting)
  - DocumentId (number, foreign key to Document)
  - Title (string)
  - Type (string, e.g., "Board Proposal")
  - Summary (string)
  - ProponentName (string)
  - ProponentRationale (string)
  - BoardRationale (string)
  - RawText (string)
  - BoardRecommendation (string)
  - ExtractedDate (date, optional)
- **Relationships**: Many-to-one with Meeting and Document; one-to-many with Votes.

### 6. Vote (Firm's Voting Decisions)
- **Purpose**: Tracks voting decisions and rationale per proposal.
- **Fields**:
  - Id (number, primary key)
  - ProposalId (number, foreign key to Proposal)
  - Decision (string, e.g., "For")
  - Rationale (string)
  - VotedBy (string)
  - VoteDate (date)
- **Relationships**: Many-to-one with Proposal.

## Key Relationships Overview
- Issuer → Meetings (1:N)
- Meeting → Documents (1:N), Proposals (1:N), MeetingNotes (1:N)
- Document → Proposals (1:N)
- Proposal → Votes (1:N)

## Notes
- Data types are suggested for implementation (e.g., in TypeScript or database).
- Fields can be adjusted for specific requirements.
- This model supports automation workflows like AI proposal extraction from DEF 14A.
