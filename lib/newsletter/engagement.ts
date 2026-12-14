export function newsletterEligible(input: {visibleMs:number;scroll:number;width:number;dismissed:string|null;shownAt:number;now:number}):boolean {
  return input.width >= 768 && !input.dismissed && input.visibleMs >= 120_000 && input.scroll >= 0.6 && (!input.shownAt || input.now-input.shownAt >= 30*86400_000);
}
