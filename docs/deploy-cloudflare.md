# Deploying to Cloudflare

The site is plain static files (`dist/`), served by Cloudflare Workers static
assets. `wrangler.jsonc` holds the config.

## One-time setup

1. In the Cloudflare dashboard go to **Workers & Pages > Create > Import a repository**
   and pick `Where-Theres-A-Will-Ltd/efbh-films`.
2. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
3. Under **Settings > Variables**, add `SITE_URL` (once the domain is known) and
   `PUBLIC_WEB3FORMS_KEY` (once the form is connected) as build variables.
4. Every push to `main` deploys to production; pull requests get a preview URL.

## Moving the domain from Webflow

1. Deploy once and check the `*.workers.dev` URL.
2. Add the domain under the Worker's **Settings > Domains & Routes > Custom domain**.
   If the domain's DNS is not on Cloudflare yet, add the site to Cloudflare first
   and change the nameservers at the registrar.
3. Set `SITE_URL` to the domain and redeploy, so canonical URLs and the sitemap are right.
4. Test the contact form on the live domain, then remove the domain from Webflow
   and cancel the Webflow site plan.

`public/_redirects` sends the old `/contact.html` and `/index.html` addresses to
the new ones.

## Contact form

1. Create a free access key at https://web3forms.com with the inbox that should
   receive enquiries.
2. Set it as `PUBLIC_WEB3FORMS_KEY` in Cloudflare and redeploy.
3. Send a test enquiry from the live site.

The key is meant to be public (it is visible in the page); Web3Forms only sends
to the inbox it was created for. To use another service instead, change
`ENDPOINT` in `src/scripts/contact-form.ts`.
