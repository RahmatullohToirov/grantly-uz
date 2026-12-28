import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import SignInModal from "@/components/auth/SignInModal";
import SignUpModal from "@/components/auth/SignUpModal";
import ThemeToggle from "./ThemeToggle";
import { Brand } from "./Brand";
import { Button } from "./ui/button";

export default function Header() {
  const [expanded, setExpanded] = useState(false);
  return (
    <header className="site-header">
      <div className="frame flex h-[70px] items-center justify-between gap-2 lg:h-20">
        <Brand />
        <nav id="site-navigation" aria-label="Main" className={expanded ? "site-nav expanded" : "site-nav"}
          onClick={event => { if ((event.target as HTMLElement).closest("a")) setExpanded(false); }}>
          <a href="/#directory">Scholarships</a>
          <a href="/#how">How it works</a>
          <Link to="/pricing">Pricing</Link>
          <Link to="/about">About</Link>
          <Link className="lg:hidden" to="/contact">Contact</Link>
          <div className="flex items-center justify-between lg:hidden">
            <ThemeToggle />
            <SignUpModal><Button>Create free account</Button></SignUpModal>
          </div>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-3 lg:ml-0">
          <div className="hidden sm:block"><ThemeToggle /></div>
          <SignInModal><Button data-signin-trigger variant="ghost" className="px-2 text-[15px] font-bold sm:px-3">Sign in</Button></SignInModal>
          <SignUpModal><Button data-signup-trigger className="hidden rounded-full px-5 text-[15px] font-bold sm:inline-flex">Get started free</Button></SignUpModal>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Toggle menu"
            aria-controls="site-navigation" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
    </header>
  );
}
