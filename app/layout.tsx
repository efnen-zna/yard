import "@fontsource-variable/dm-sans";
import "./style.css";
export const metadata = {
  title: "Yard — Service requests in the UAE",
  description:
    "Browse local service requests, compare quotes and post a request in AED.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
