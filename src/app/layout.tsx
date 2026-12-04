import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Acorpo — Seguimiento Metabólico y Nutricional de Precisión',
  description:
    'PWA de seguimiento metabólico, ingesta en 5 momentos, gasto deportivo por potencia (Watts/Split Concept2) y proyección termodinámica en gramos de peso corporal.',
  applicationName: 'Acorpo',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Acorpo',
  },
};

export const viewport: Viewport = {
  themeColor: '#059669',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="font-sans">{children}</body>
    </html>
  );
}
