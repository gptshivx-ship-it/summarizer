import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "SummarizeIt — AI Text Summarizer | Summarize Anything Instantly",
  description: "Paste any text, article, or document and get an instant AI summary with key points. Free, no signup. Supports short, medium, and detailed summaries.",
  keywords: ["text summarizer", "AI summary", "article summarizer", "summarize text", "TLDR generator", "free summarizer"],
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="min-h-screen">{children}</body></html>;
}
