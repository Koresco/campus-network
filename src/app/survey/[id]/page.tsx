import SurveyApp from '@/components/survey/SurveyApp';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function SurveyDetailPage({ params }: Props) {
  const { id } = await params;
  return <SurveyApp surveyId={id} />;
}
