import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bring ClearUs to your school',
  description:
    'Tell us about your school and how to reach its Registry. We’ll contact them for you to bring ClearUs online academic clearance to your campus.',
  openGraph: {
    title: 'Bring ClearUs to your school | ClearUs',
    description:
      'Tell us about your school and how to reach its Registry. We’ll contact them for you to bring ClearUs online academic clearance to your campus.',
  },
};

export default function RequestSchoolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
