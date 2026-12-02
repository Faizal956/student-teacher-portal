import React from 'react';
import { CoordinatorOverview } from '../components/dashboard/CoordinatorOverview';

export function TeacherDashboard() {
  return <CoordinatorOverview isAdmin={false} />;
}
