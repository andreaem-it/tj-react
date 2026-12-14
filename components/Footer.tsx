import Image from "next/image";
import Link from "next/link";
import GoogleCmpPreferencesButton from "@/components/GoogleCmpPreferencesButton";
import { ANDREA_EMILI } from "@/lib/editorialIdentity";

export default function Footer() {
  return (
    <footer className="relative z-10 bg-header-bg border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-[10px] sm:px-4 xl:px-12 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex min-h-11 items-center shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="TechJournal">
            <Image src="/techjournal-logo-grey.webp" alt="" width={449} height={72} className="h-7 w-auto object-contain dark:hidden" aria-hidden />
            <Image src="/techjournal-logo.webp" alt="" width={447} height={72} className="hidden h-7 w-auto object-contain dark:block" aria-hidden />
          </Link>
          <p className="text-muted text-sm">
            © {new Date().getFullYear()} TechJournal. Tutti i diritti riservati.
          </p>
          <nav className="flex flex-wrap items-center justify-center gap-4 md:gap-6" aria-label="Link utili">
            <a href="/feed.xml" className="inline-flex min-h-11 items-center text-muted hover:text-accent text-sm">RSS</a>
            <Link href="/chi-siamo" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Chi siamo
            </Link>
            <Link href="/contatti" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Contatti
            </Link>
            <Link href="/archivio" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Archivio
            </Link>
            <Link href="/topic" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Argomenti
            </Link>
            <Link href="/personale" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Area personale
            </Link>
            <Link href="/compatibility" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Compatibilità Apple
            </Link>
            <Link href="/lavora-con-noi" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Lavora con noi
            </Link>
            <Link href="/politica-editoriale" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Politica editoriale
            </Link>
            <Link href="/correzioni" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Correzioni
            </Link>
            <Link href="/fonti" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Fonti
            </Link>
            <Link href="/ai-e-automazione" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Automazione e AI
            </Link>
            <Link href="/privacy" className="inline-flex min-h-11 items-center text-muted hover:text-accent transition-colors text-sm" prefetch={false}>
              Privacy e Cookie policy
            </Link>
            <GoogleCmpPreferencesButton />
          </nav>
        </div>
        <p className="text-muted text-xs mt-6 pt-6 border-t border-border w-full text-center">
          <strong>TechJournal</strong> è un progetto editoriale indipendente e non costituisce una
          testata giornalistica registrata ai sensi della legge 8 febbraio 1948, n. 47. La
          responsabilità editoriale è di{" "}
          <Link href={ANDREA_EMILI.url} className="font-semibold text-foreground hover:underline">
            {ANDREA_EMILI.name}
          </Link>
          . I contenuti seguono la nostra{" "}
          <Link href="/politica-editoriale" className="text-foreground hover:underline">
            politica editoriale
          </Link>
          , indicano le{" "}
          <Link href="/fonti" className="text-foreground hover:underline">
            fonti
          </Link>{" "}
          e prevedono un processo pubblico per{" "}
          <Link href="/correzioni" className="text-foreground hover:underline">
            segnalazioni e correzioni
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
