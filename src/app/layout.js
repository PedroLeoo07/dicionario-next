import "./globals.css";


export const metadata = {
  title: "Rev03",
  description: " 3° Revisão",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body >
        {children}
      </body>
    </html>
  );
}
