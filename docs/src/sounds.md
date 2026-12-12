# Sounds

Sounds is search and preview for Freesound, powered by the Freesound API. Search sounds and stream previews right on the page.

- **Preview-only:** the page never returns the original audio file or a download, and it never serves tracker module files. Previews stream from Freesound's servers.
- **Every sound is credited** to its creator, with a link back to the original.
- **Setup first:** the page calls the Freesound API from your browser, so it needs a Freesound API key, registered free at [freesound.org/apiv2/apply](https://freesound.org/apiv2/apply/). Enter it in the Setup box on the page and save it — it is stored only in your own browser (localStorage). Until an API key is saved, search returns no results.
- **Show more** loads more results beyond the first page.
