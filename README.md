# Kodi Website

This is the repo for the kodi.tv website, built with [Astro](https://astro.build/).

## Getting Started

```bash
pnpm install

# Run the development server
pnpm dev
```

Then open [http://localhost:4321](http://localhost:4321) in your browser to see the site.

## Scripts

| Command              | Action                                 |
| -------------------- | -------------------------------------- |
| `pnpm dev`           | Start the development server           |
| `pnpm build`         | Build the production site to `dist/`   |
| `pnpm preview`       | Preview the production build locally   |
| `pnpm check:lint`    | Check for lint errors                  |
| `pnpm fix:lint`      | Auto-fix lint errors                   |
| `pnpm test`          | Run tests                              |

## Banner ads

The download pages (`/download/<platform>/` and `/download/thanks/<platform>/`)
have three banner slots. Each one stays empty until its build-time environment
variable holds an ad network's banner tag (set them in the Netlify site settings):

| Variable | Size | Shown |
| --- | --- | --- |
| `BANNER_TAG_LEADERBOARD` | 728x90 | `lg` and wider |
| `BANNER_TAG_SIDEBAR` | 300x250 | `2xl` and wider |
| `BANNER_TAG_INLINE` | 300x250 | all widths (below `2xl` when a sidebar tag is set) |

Tags run in a sandboxed iframe with an opaque origin. Ad code cannot read the
page or redirect it, but it also cannot read cookies or storage, so tags that
need them will not serve. Use absolute URLs in tags. A slot writes its tag only while
its breakpoint shows it (not `display: none`). The iframe is lazy, so the
browser may wait to run a tag until the slot nears the viewport. The
`Cross-Origin-Opener-Policy` header for `/download/*` in
`static/_headers` stops ad popups from redirecting the page; add the same header
to any other path that shows a banner slot.

The sandbox cannot stop an ad from looking like a Kodi download button. Before
setting a tag, block software-download and fake-button ads in the ad network's
settings. A new or changed tag takes effect after the next site build.

## Issues

If you are having issues with the site, please submit a GitHub issue.

## Content

For team members who need to do content or programmatic maintenance, please see the wiki for instructions and documentation.
