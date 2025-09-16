import { Routes } from '@angular/router';
import { MeetingsComponent } from './meetings/meetings';
import { ProposalsComponent } from './proposals/proposals';
import { DirectorsComponent } from './directors/directors';

export const routes: Routes = [
  { path: '', component: MeetingsComponent },
  { path: 'directors', component: DirectorsComponent },
  { path: 'proposals/:id', component: ProposalsComponent },
  { path: '**', redirectTo: '' }
];
