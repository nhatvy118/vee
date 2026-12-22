# Content

Each section is its own folder. Add or edit one Markdown file and the site picks it up on the next build. Files whose name starts with `_` are templates and never show up on the site.

| Folder | One file = | URL |
|---|---|---|
| `about/about.md` | your profile (front matter) and bio (body) | `/about`, home page |
| `experience/` | one job or school, shown as a timeline | `/about` |
| `projects/projects.md` | which GitHub repositories to hide; projects themselves come live from GitHub | `/projects` |
| `posts/` | one blog post | `/blog/<file-name>` |
| `memories/` | one moment, every image in it is a photo | `/memories` |

Images go next to the Markdown file (`![caption](./photo.jpg)`) or come from any storage by full URL.
