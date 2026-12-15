/**
 * Wrap Markdown tables in a scroll container so wide financial tables never
 * force the page body to scroll horizontally on mobile.
 */
export function rehypeWrapTables() {
  return (tree) => {
    const isTableWrap = (node) =>
      node.type === 'element' &&
      node.tagName === 'div' &&
      Array.isArray(node.properties?.className) &&
      node.properties.className.includes('table-wrap');

    const visit = (node) => {
      if (!node.children) return;
      for (let index = 0; index < node.children.length; index += 1) {
        const child = node.children[index];
        if (child.type === 'element' && child.tagName === 'table' && !isTableWrap(node)) {
          node.children[index] = {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrap'] },
            children: [child],
          };
        } else {
          visit(child);
        }
      }
    };

    visit(tree);
  };
}
