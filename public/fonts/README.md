# Self-hosted fonts

These are the regular, normal, weight 400 Latin WOFF2 files used by the Figma design. They were downloaded unchanged from Google Fonts on 2026-12-06. Each family's original SIL Open Font License 1.1 is included in its directory.

| Family | Local file | Original download | Original license |
| --- | --- | --- | --- |
| Lora | `lora/latin-400-normal.woff2` | [Google Fonts v37](https://fonts.gstatic.com/s/lora/v37/0QI6MX1D_JOuGQbT0gvTJPa787weuxJBkq18ndeYxZ0.woff2) | [OFL.txt](https://github.com/google/fonts/blob/main/ofl/lora/OFL.txt) |
| Inter | `inter/latin-400-normal.woff2` | [Google Fonts v20](https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2) | [OFL.txt](https://github.com/google/fonts/blob/main/ofl/inter/OFL.txt) |
| IBM Plex Mono | `ibm-plex-mono/latin-400-normal.woff2` | [Google Fonts v23](https://fonts.gstatic.com/s/ibmplexmono/v23/-F63fjptAgt5VM-kVkqdyU8n1i8q131nj-o.woff2) | [OFL.txt](https://github.com/google/fonts/blob/main/ofl/ibmplexmono/OFL.txt) |

The Latin subsets include common Western European accents and punctuation. Other characters use the CSS fallback fonts. Additional scripts and dedicated bold or italic faces can be added when content requires them; only the regular faces are registered now.

The `@font-face` rules in `src/styles/global.css` use local files with `font-display: swap`. There are no Google Fonts stylesheet imports, runtime font-service requests, or font-package dependencies.
