export const codeBlockFocus = {
  name: 'code-block-focus',
  element: {
    filter: ['pre'],
    visit(node, ctx) {
      const code = node.children?.some(child => child.type === 'element' && child.tagName === 'code');
      if (!code) return;

      ctx.setProperty(node, 'tabIndex', 0);
      if (!node.properties?.role) ctx.setProperty(node, 'role', 'group');
      if (!node.properties?.ariaLabel && !node.properties?.ariaLabelledBy) {
        ctx.setProperty(node, 'ariaLabel', 'Code block');
      }
    },
  },
};
