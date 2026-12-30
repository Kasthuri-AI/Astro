/** Turn the numbers into a level the frontend can word in any language. */
export function ashtakootaLevel(total) {
  return total >= 28 ? 'excellent' : total >= 21 ? 'good' : total >= 18 ? 'acceptable' : 'low';
}
export function poruthamLevel(passed) {
  return passed >= 9 ? 'strong' : passed >= 7 ? 'fair' : 'weak';
}
