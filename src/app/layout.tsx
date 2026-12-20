import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = {
  title: "THALWEG · Riverine Sensing System",
  description: "Interactive hydrographic engineering briefing",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
