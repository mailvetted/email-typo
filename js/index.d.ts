export interface SuggestOptions {
  /** Extra domains to suggest (for example your country's providers). */
  domains?: string[];
  /** Domains that must never be "corrected". */
  legit?: string[];
}
/** The corrected address, e.g. "jane@gmail.com" for "jane@gmial.com"; null when it looks right. */
export declare function suggest(email: string, options?: SuggestOptions): string | null;
/** The corrected domain, e.g. "gmail.com" for "gmial.com"; null when it looks right. */
export declare function suggestDomain(domain: string, options?: SuggestOptions): string | null;
/** Damerau-Levenshtein distance (optimal string alignment). */
export declare function distance(a: string, b: string): number;
export declare const domains: { targets: Set<string>; legit: Set<string> };
export default suggest;
