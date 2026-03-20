import type { Metadata } from 'next';
import SurveyDashboard from '@/components/survey/SurveyDashboard';

export const metadata: Metadata = {
  title: 'NetSite Field Surveyor | Koryahn Technologies',
  description: 'Offline-first campus network site survey tool',
};

export default function SurveyPage() {
  return <SurveyDashboard />;
}
