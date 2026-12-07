export function codeBlockFocus({ base = '/' } = {}) {
  const prefix = base === '/' ? '' : `/${base.replace(/^\/+|\/+$/g, '')}`;

  return {
    name: 'markdown-accessibility-and-site-paths',
    element: {
      filter: ['pre', 'a', 'img'],
      visit(node, ctx) {
        if (node.tagName === 'a') {
          const href = node.properties?.href;
          if (typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) {
            ctx.setProperty(node, 'href', `${prefix}${href}`);
          }
          return;
        }

        if (node.tagName === 'img') {
          const src = node.properties?.src;
          if (typeof src !== 'string') return;

          const astro = ctx.data.astro;
          if (astro?.frontmatter?.draft === true) {
            // Unused imports are still emitted by Astro, even when a draft has no route.
            const imagePath = decodeURI(src);
            astro.localImagePaths.delete(imagePath);
            astro.remoteImagePaths.delete(imagePath);
          } else if (src.startsWith('/') && !src.startsWith('//')) {
            ctx.setProperty(node, 'src', `${prefix}${src}`);
          }
          return;
        }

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
