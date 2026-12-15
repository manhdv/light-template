/**
 * Keep KaTeX's rendered HTML/MathML out of the Pagefind index. Without this,
 * search excerpts contain raw LaTeX (`r_e = r_f + \beta ...`) because the
 * annotation layer is text in the document.
 */
export function rehypePagefindIgnoreMath() {
  return (tree) => {
    const visit = (node) => {
      const classes = Array.isArray(node.properties?.className)
        ? node.properties.className
        : [];
      if (classes.includes('katex') || classes.includes('katex-display')) {
        node.properties['data-pagefind-ignore'] = '';
        return;
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
