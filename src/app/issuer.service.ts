import { Injectable } from '@angular/core';
import { Issuer } from './models/issuer.model';

@Injectable({
  providedIn: 'root'
})
export class IssuerService {
  private issuers: Issuer[] = this.generateDummyIssuers();

  private generateDummyIssuers(): Issuer[] {
    return [
      { id: 1, name: 'Apple Inc.', ticker: 'AAPL', sector: 'Technology', website: 'https://www.apple.com', marketCap: 3000, cik: '0000320193', exchange: 'NASDAQ', industry: 'Consumer Electronics' },
      { id: 2, name: 'Tesla Inc.', ticker: 'TSLA', sector: 'Automotive', website: 'https://www.tesla.com', marketCap: 800, cik: '0001318605', exchange: 'NASDAQ', industry: 'Electric Vehicles' },
      { id: 3, name: 'Microsoft Corp.', ticker: 'MSFT', sector: 'Technology', website: 'https://www.microsoft.com', marketCap: 2500, cik: '0000789019', exchange: 'NASDAQ', industry: 'Software' },
      { id: 4, name: 'Amazon.com', ticker: 'AMZN', sector: 'Consumer Discretionary', website: 'https://www.amazon.com', marketCap: 1500, cik: '0001018724', exchange: 'NASDAQ', industry: 'E-commerce' },
      { id: 5, name: 'Google LLC', ticker: 'GOOGL', sector: 'Technology', website: 'https://www.google.com', marketCap: 1800, cik: '0001652044', exchange: 'NASDAQ', industry: 'Internet Services' },
      { id: 6, name: 'Meta Platforms', ticker: 'META', sector: 'Technology', website: 'https://www.meta.com', marketCap: 600, cik: '0001326801', exchange: 'NASDAQ', industry: 'Social Media' },
      { id: 7, name: 'NVIDIA Corp.', ticker: 'NVDA', sector: 'Technology', website: 'https://www.nvidia.com', marketCap: 1200, cik: '0001045810', exchange: 'NASDAQ', industry: 'Semiconductors' },
      { id: 8, name: 'Adobe Inc.', ticker: 'ADBE', sector: 'Technology', website: 'https://www.adobe.com', marketCap: 250, cik: '0000796343', exchange: 'NASDAQ', industry: 'Software' },
      { id: 9, name: 'Salesforce', ticker: 'CRM', sector: 'Technology', website: 'https://www.salesforce.com', marketCap: 200, cik: '0001108524', exchange: 'NYSE', industry: 'Cloud Computing' },
      { id: 10, name: 'Oracle Corp.', ticker: 'ORCL', sector: 'Technology', website: 'https://www.oracle.com', marketCap: 300, cik: '0001341439', exchange: 'NYSE', industry: 'Enterprise Software' }
    ];
  }

  getIssuers(): Issuer[] {
    return this.issuers;
  }

  getIssuerById(id: number): Issuer | undefined {
    return this.issuers.find(issuer => issuer.id === id);
  }
}
