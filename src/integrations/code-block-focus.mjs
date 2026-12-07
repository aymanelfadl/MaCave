export function codeBlockFocus({ base = '/' } = {}) {
  const prefix = base === '/' ? '' : `/${base.replace(/^\/+|\/+$/g, '')}`;

  return {
  name: 'markdown-accessibility-and-base-path',
  element: {
    filter: ['pre', 'a', 'img'],
    visit(node, ctx) {
      if (node.tagName === 'a' && typeof node.properties?.href === 'string' && node.properties.href.startsWith('/') && !node.properties.href.startsWith('//')) {
        ctx.setProperty(node, 'href', `${prefix}${node.properties.href}`);
        return;
      }

      if (node.tagName === 'img' && typeof node.properties?.src === 'string' && node.properties.src.startsWith('/') && !node.properties.src.startsWith('//')) {
        ctx.setProperty(node, 'src', `${prefix}${node.properties.src}`);
        return;
      }

      if (node.tagName !== 'pre') return;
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
}
