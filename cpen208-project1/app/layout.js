import "./globals.css";

export const metadata = {
  title: "CPEN Department Portal",
  description: "CPEN 208 Project 1 — Computer Engineering Department Portal",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
