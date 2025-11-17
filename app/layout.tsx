// app/layout.tsx
import React from "react";
import "./globals.css";

export const metadata = {
  title: "Openbook",
  description: "Frontend",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Никакой динамики для <html>
  const bodyClass = "antialiased bg-white text-gray-900";

  return (
    <html lang="en">
      <body className={bodyClass}>
        {children}
      </body>
    </html>
  );
}
