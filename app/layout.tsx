import "bootstrap/dist/css/bootstrap.min.css";
import Metadata

export const metadata: Metadata = {
  title: "Curd-learn App",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
