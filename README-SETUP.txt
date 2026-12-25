NETLIFY + GITHUB PAGES SETUP
1. Put all files INSIDE this site folder in the root of a GitHub repository. Include netlify/ and netlify.toml. Keep content.json in root.
2. Connect that repository to Netlify (not a manual ZIP deploy). Publish directory: . ; no build command. Deploy.
3. In Netlify Site configuration > Environment variables set:
   GITHUB_REPO = owner/repository
   GITHUB_BRANCH = main (or your actual branch)
   GITHUB_TOKEN = fine-grained GitHub personal access token with Contents: Read and write on this repository only
   WEDDING_ADMIN_PASSWORD = a strong unique password you choose
   Ensure variables are available to Functions. Redeploy after setting them.
4. Open https://YOUR-SITE.netlify.app/controlpanel.html and log in with the password. Edit; auto-save commits content.json to GitHub. Never put token or password in repository files.
5. Enable GitHub Pages from the same branch / root. Both sites read their deployed content.json every 5 seconds. Netlify and GitHub Pages rebuild after a commit, so changes appear after deployment (not necessarily 5 seconds). The admin panel works only on Netlify, not GitHub Pages.
6. Images uploaded in panel are embedded in content.json; keep images small. GitHub API size limits apply. Avoid simultaneous editors. For security use a strong password; the session token lasts 8 hours. Logout clears the browser token; rotate password to invalidate tokens.
If repository is private, check whether your GitHub Pages plan supports it. Public content is visible to visitors.
