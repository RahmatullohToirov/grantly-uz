import { Instagram, Linkedin, Send } from "lucide-react";
import { Brand } from "./Brand";

export default function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="frame">
        <div className="grid gap-9 py-12 text-[15px] sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div><Brand /><p className="mt-4 max-w-xs leading-relaxed text-muted-foreground">Find funding, understand the requirements and keep your next deadline in sight.</p></div>
          <div className="grid content-start gap-2"><strong>Explore</strong>
            <a href="/#directory">Scholarships</a><a href="/#how">How it works</a><a href="/features">Features</a>
          </div>
          <div className="grid content-start gap-2"><strong>Grantly</strong>
            <a href="/about">About us</a><a href="/pricing">Pricing</a><a href="/contact">Contact</a>
          </div>
          <div className="grid content-start gap-2"><strong>Get in touch</strong>
            <a href="mailto:info@grantly.uz">info@grantly.uz</a>
            <div className="mt-2 flex gap-5">
              <a href="https://t.me/grantly_uz" aria-label="Telegram"><Send size={18}/></a>
              <a href="https://www.instagram.com/grantly_uz/" aria-label="Instagram"><Instagram size={18}/></a>
              <a href="https://www.linkedin.com/company/grantly-uz/" aria-label="LinkedIn"><Linkedin size={18}/></a>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t py-6 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} Grantly</span><span>Tashkent, Uzbekistan</span>
        </div>
      </div>
    </footer>
  );
}
