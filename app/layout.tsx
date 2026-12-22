import "./globals.css";
import { Poppins } from "next/font/google";
import SiteMotionShell from "@/components/motion/SiteMotionShell";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "HMPS MPI UIN SATU",
  description: "Website Resmi HMPS MPI UIN SATU",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className={poppins.className}>
        <SiteMotionShell>{children}</SiteMotionShell>
      </body>
    </html>
  );
}
