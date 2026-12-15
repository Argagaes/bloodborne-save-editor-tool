// Center the full scaled graph horizontally; retain the top of its timeline.
export function centeredGraphScroll(scrollWidth, clientWidth) {
  return Math.max(0, (scrollWidth-clientWidth)/2);
}
