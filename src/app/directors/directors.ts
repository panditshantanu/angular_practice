import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { ColDef } from 'ag-grid-community';
import { ActivatedRoute } from '@angular/router';
import { Director } from '../models/director.model';

@Component({
  selector: 'app-directors',
  imports: [CommonModule, AgGridModule, FormsModule],
  templateUrl: './directors.html',
  styleUrl: './directors.css'
})
export class DirectorsComponent implements OnInit {
  directors: Director[] = [];
  filteredDirectors: Director[] = [];
  selectedDirector: Director | null = null;
  showDetail = false;
  selectedCompany: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.loadMockData();
    this.route.queryParams.subscribe(params => {
      this.selectedCompany = params['company'] || '';
      this.filterDirectors();
    });
    // Ensure filtering happens after data is loaded
    this.filterDirectors();
  }

  get totalDirectors(): number {
    return this.filteredDirectors.length;
  }

  get independentCount(): number {
    return this.filteredDirectors.filter(d => d.independence).length;
  }

  get totalCompensation(): number {
    return this.filteredDirectors.reduce((sum, d) => sum + d.compensation.total, 0);
  }

  filterDirectors(): void {
    if (this.selectedCompany) {
      this.filteredDirectors = this.directors.filter(d => d.company === this.selectedCompany);
    } else {
      this.filteredDirectors = this.directors;
    }
  }

  loadMockData(): void {
    this.directors = [
      {
        id: 1,
        name: 'John Doe',
        role: 'CEO',
        tenure: 5,
        age: 55,
        independence: false,
        committees: ['Executive'],
        bio: 'Experienced executive with 20 years in oil industry.',
        company: 'Chevron',
        compensation: {
          total: 12000000,
          salary: 1000000,
          bonus: 2000000,
          stockAwards: 8000000,
          options: 1000000,
          perks: 100000,
          history: [
            { year: 2023, total: 12000000 },
            { year: 2022, total: 11000000 },
            { year: 2021, total: 10000000 }
          ]
        }
      },
      {
        id: 2,
        name: 'Jane Smith',
        role: 'Independent Director',
        tenure: 3,
        age: 62,
        independence: true,
        committees: ['Audit', 'Compensation'],
        bio: 'Former CFO of major corporation.',
        company: 'Chevron',
        compensation: {
          total: 250000,
          salary: 150000,
          bonus: 0,
          stockAwards: 100000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 250000 },
            { year: 2022, total: 240000 },
            { year: 2021, total: 230000 }
          ]
        }
      },
      {
        id: 3,
        name: 'Michael Johnson',
        role: 'CFO',
        tenure: 4,
        age: 48,
        independence: false,
        committees: ['Finance', 'Executive'],
        bio: 'CPA with extensive financial experience.',
        company: 'Chevron',
        compensation: {
          total: 8500000,
          salary: 800000,
          bonus: 1500000,
          stockAwards: 5500000,
          options: 700000,
          perks: 50000,
          history: [
            { year: 2023, total: 8500000 },
            { year: 2022, total: 7800000 },
            { year: 2021, total: 7200000 }
          ]
        }
      },
      {
        id: 4,
        name: 'Sarah Wilson',
        role: 'Independent Director',
        tenure: 6,
        age: 58,
        independence: true,
        committees: ['Audit', 'Risk'],
        bio: 'Former audit partner at Big 4 firm.',
        company: 'Chevron',
        compensation: {
          total: 275000,
          salary: 175000,
          bonus: 0,
          stockAwards: 100000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 275000 },
            { year: 2022, total: 265000 },
            { year: 2021, total: 255000 }
          ]
        }
      },
      {
        id: 5,
        name: 'Robert Brown',
        role: 'COO',
        tenure: 3,
        age: 52,
        independence: false,
        committees: ['Operations', 'Executive'],
        bio: 'Operations expert with global experience.',
        company: 'Chevron',
        compensation: {
          total: 9500000,
          salary: 900000,
          bonus: 1800000,
          stockAwards: 6000000,
          options: 800000,
          perks: 70000,
          history: [
            { year: 2023, total: 9500000 },
            { year: 2022, total: 8800000 },
            { year: 2021, total: 8100000 }
          ]
        }
      },
      {
        id: 6,
        name: 'Emily Davis',
        role: 'Independent Director',
        tenure: 4,
        age: 65,
        independence: true,
        committees: ['Compensation', 'Nominating'],
        bio: 'HR executive and compensation expert.',
        company: 'Chevron',
        compensation: {
          total: 260000,
          salary: 160000,
          bonus: 0,
          stockAwards: 100000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 260000 },
            { year: 2022, total: 250000 },
            { year: 2021, total: 240000 }
          ]
        }
      },
      {
        id: 7,
        name: 'David Miller',
        role: 'Independent Director',
        tenure: 8,
        age: 70,
        independence: true,
        committees: ['Audit', 'Finance'],
        bio: 'Retired banking executive.',
        company: 'Chevron',
        compensation: {
          total: 290000,
          salary: 190000,
          bonus: 0,
          stockAwards: 100000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 290000 },
            { year: 2022, total: 280000 },
            { year: 2021, total: 270000 }
          ]
        }
      },
      {
        id: 8,
        name: 'Lisa Anderson',
        role: 'VP Operations',
        tenure: 2,
        age: 45,
        independence: false,
        committees: ['Operations'],
        bio: 'Engineering background with operational focus.',
        company: 'Chevron',
        compensation: {
          total: 3200000,
          salary: 400000,
          bonus: 600000,
          stockAwards: 2000000,
          options: 200000,
          perks: 20000,
          history: [
            { year: 2023, total: 3200000 },
            { year: 2022, total: 2800000 },
            { year: 2021, total: 2400000 }
          ]
        }
      },
      {
        id: 9,
        name: 'James Wilson',
        role: 'Independent Director',
        tenure: 5,
        age: 67,
        independence: true,
        committees: ['Nominating', 'Governance'],
        bio: 'Corporate governance expert.',
        company: 'Chevron',
        compensation: {
          total: 265000,
          salary: 165000,
          bonus: 0,
          stockAwards: 100000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 265000 },
            { year: 2022, total: 255000 },
            { year: 2021, total: 245000 }
          ]
        }
      },
      {
        id: 11,
        name: 'Tim Cook',
        role: 'CEO',
        tenure: 10,
        age: 63,
        independence: false,
        committees: ['Executive'],
        bio: 'Former COO of Apple, responsible for operations and sales.',
        company: 'Apple Inc.',
        compensation: {
          total: 15000000,
          salary: 3000000,
          bonus: 6000000,
          stockAwards: 5000000,
          options: 1000000,
          perks: 100000,
          history: [
            { year: 2023, total: 15000000 },
            { year: 2022, total: 14000000 },
            { year: 2021, total: 13000000 }
          ]
        }
      },
      {
        id: 12,
        name: 'Luca Maestri',
        role: 'CFO',
        tenure: 8,
        age: 60,
        independence: false,
        committees: ['Finance', 'Executive'],
        bio: 'Former VP of Corporate Controller at Apple.',
        company: 'Apple Inc.',
        compensation: {
          total: 4500000,
          salary: 1500000,
          bonus: 1500000,
          stockAwards: 1400000,
          options: 100000,
          perks: 50000,
          history: [
            { year: 2023, total: 4500000 },
            { year: 2022, total: 4200000 },
            { year: 2021, total: 3800000 }
          ]
        }
      },
      {
        id: 13,
        name: 'Arthur D. Levinson',
        role: 'Independent Director',
        tenure: 20,
        age: 74,
        independence: true,
        committees: ['Audit', 'Compensation'],
        bio: 'Former CEO of Genentech, biotechnology pioneer.',
        company: 'Apple Inc.',
        compensation: {
          total: 420000,
          salary: 250000,
          bonus: 0,
          stockAwards: 170000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 420000 },
            { year: 2022, total: 410000 },
            { year: 2021, total: 400000 }
          ]
        }
      },
      {
        id: 14,
        name: 'Wanda Austin',
        role: 'Independent Director',
        tenure: 5,
        age: 68,
        independence: true,
        committees: ['Audit', 'Nominating'],
        bio: 'Former President and CEO of The Aerospace Corporation.',
        company: 'Apple Inc.',
        compensation: {
          total: 380000,
          salary: 220000,
          bonus: 0,
          stockAwards: 160000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 380000 },
            { year: 2022, total: 370000 },
            { year: 2021, total: 360000 }
          ]
        }
      },
      {
        id: 15,
        name: 'James Gorman',
        role: 'Independent Director',
        tenure: 3,
        age: 65,
        independence: true,
        committees: ['Compensation', 'Finance'],
        bio: 'CEO of Morgan Stanley, financial services expert.',
        company: 'Apple Inc.',
        compensation: {
          total: 410000,
          salary: 240000,
          bonus: 0,
          stockAwards: 170000,
          options: 0,
          perks: 0,
          history: [
            { year: 2023, total: 410000 },
            { year: 2022, total: 400000 },
            { year: 2021, total: 390000 }
          ]
        }
      }
    ];
  }

  columnDefs: ColDef[] = [
    { field: 'name', headerName: 'Name', sortable: true },
    { field: 'role', headerName: 'Role', sortable: true },
    { field: 'tenure', headerName: 'Tenure (Years)', sortable: true },
    { field: 'age', headerName: 'Age', sortable: true },
    { field: 'independence', headerName: 'Independent', sortable: true, cellRenderer: (params: any) => params.value ? 'Yes' : 'No' },
    { field: 'compensation.total', headerName: 'Total Comp ($)', sortable: true, valueFormatter: (params: any) => '$' + params.value.toLocaleString() }
  ];

  onRowClicked(event: any): void {
    this.selectedDirector = event.data;
    this.showDetail = true;
  }

  closeDetail(): void {
    this.showDetail = false;
    this.selectedDirector = null;
  }
}
