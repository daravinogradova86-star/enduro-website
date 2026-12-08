import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Колея — мотоциклы эндуро",
  description: "Каталог эндуро KTM, Kawasaki и Husqvarna. Выберите мотоцикл и согласуйте доставку.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
