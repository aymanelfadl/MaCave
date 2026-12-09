const articlePath = /\/src\/content\/(?:writings|notes|experiments|library)\//;

export function codeBlockFocus({ base = '/' } = {}) {
  const prefix = base === '/' ? '' : `/${base.replace(/^\/+|\/+$/g, '')}`;

  return {
    name: 'markdown-accessibility-and-links',
    element: {
      filter: ['pre', 'a', 'img'],
      visit(node, ctx) {
        if (node.tagName === 'a') {
          const href = node.properties?.href;
          if (typeof href !== 'string') return;
          if (href.startsWith('/') && !href.startsWith('//')) {
            ctx.setProperty(node, 'href', `${prefix}${href}`);
          }

          const destination = href.trim();
          const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(destination);
          const isPageLink = destination && !destination.startsWith('#')
            && (!hasScheme || /^https?:/i.test(destination));
          if (isPageLink && articlePath.test(ctx.fileURL?.pathname ?? '')
            && !node.properties?.target && node.properties?.download === undefined) {
            const rel = node.properties?.rel;
            const tokens = Array.isArray(rel) ? rel : typeof rel === 'string' ? rel.match(/\S+/g) ?? [] : [];
            ctx.setProperty(node, 'target', '_blank');
            ctx.setProperty(node, 'rel', [...new Set([...tokens, 'noopener'])].join(' '));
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
