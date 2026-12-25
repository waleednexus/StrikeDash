import "./globals.css";
import "../styles/strikedash.css";

const fontVariables = {
  "--font-display": '"Arial Narrow", "Roboto Condensed", "Liberation Sans Narrow", sans-serif',
  "--font-body": '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
};

export const metadata = {
  title: "MIDNIGHT RACER | StrikeDash",
  description: "Run the city. Beat the system. A cinematic urban night-runner.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" style={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
