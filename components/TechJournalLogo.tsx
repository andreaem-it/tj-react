/** Il link ha già un nome accessibile. Il CSS seleziona solo il logo del tema attivo. */
export default function TechJournalLogo() {
  return (
    <span
      aria-hidden="true"
      className="block h-9 aspect-[449/72] max-[359px]:h-7 bg-contain bg-center bg-no-repeat bg-[url('/techjournal-logo-grey.webp')] dark:bg-[url('/techjournal-logo.webp')]"
    />
  );
}
