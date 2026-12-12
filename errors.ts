/**
 * Maps raw browser/collector errors to the plain-language messages the run
 * page shows. Order matters: a new failure class must never be hidden behind
 * a wrong explanation. Messages that are already plain language (the security
 * errors, the stale-job notice) match no pattern and pass through as-is.
 */
export function describeAuditError(message: string | undefined): string {
  if (!message) return 'The audit could not be completed.'
  if (
    /Target page, context or browser has been closed/i.test(message)
    || /The browser closed while loading the page/i.test(message)
    || /ERR_INSUFFICIENT_RESOURCES/i.test(message)
  ) {
    return 'The browser closed while loading this site. It may be too heavy to render here — try again, or try a lighter page.'
  }
  if (/The browser did not receive a document response/i.test(message)) {
    return 'The website did not return a page. Try again, or check the site is online.'
  }
  if (/Timeout \d+ms exceeded/i.test(message) || /timed out/i.test(message)) {
    return 'The site took too long to load. Try again in a few minutes.'
  }
  if (/ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|ENOTFOUND|hostname could not be resolved/i.test(message)) {
    return 'We could not reach this website. Check the address and that the site is online.'
  }
  if (/exceeds the collection limit/i.test(message)) {
    return 'The page is too large for an audit. Try a smaller page.'
  }
  return message
}