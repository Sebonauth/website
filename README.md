# Personal site starter

Static one-page portfolio inspired by `jackfriks.com`, built to work on GitHub Pages without a build step.

## Edit your content

Update [`content.js`](./content.js) with:

- your name
- your short intro
- your social links
- your project list
- your writing/resources list
- your gallery image URLs or local asset paths
- your featured video/article/podcast link

## Add images

- Profile photo: set `profile.avatarUrl` in [`content.js`](./content.js)
- Local images: put files in `assets/` and reference them like `./assets/your-file.jpg`

## Local preview

Run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## GitHub Pages

This repo already includes [`deploy.yml`](./.github/workflows/deploy.yml).

After you push to `main`:

1. In GitHub, open `Settings -> Pages`
2. Set `Source` to `GitHub Actions`
3. The workflow will publish the site automatically on every push

Relative asset paths are used, so this works both for `username.github.io` repos and normal project repos.
