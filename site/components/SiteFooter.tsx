import Image from "next/image";
import Link from "next/link";
import { APP_STORE_URL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <Link className="brand" href="/">
            <Image src="/icon.png" alt="" width={40} height={40} />
            Kumusta
          </Link>
          <p className="tagline">Everyday spoken Tagalog, with Tuko by your side.</p>
        </div>
        <div>
          <h4>App</h4>
          <ul>
            <li><a href={APP_STORE_URL}>Download</a></li>
            <li><Link href="/#how-it-works">How it works</Link></li>
            <li><Link href="/#faq">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h4>Help</h4>
          <ul>
            <li><Link href="/support">Support</Link></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/terms">Terms of Use</Link></li>
          </ul>
        </div>
        <p className="legal-line">
          <span>© {new Date().getFullYear()} Kumusta</span>
          <span>Salamat sa pagbisita!</span>
        </p>
      </div>
    </footer>
  );
}
