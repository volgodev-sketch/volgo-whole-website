# VolGO Official Website (v1)

Plain HTML, CSS and JavaScript. No frameworks, no build step.
Content comes from "VolGO Official Website: Content Pack v1" (Mathivanan, 21 Dec 2026).

## Run it on your computer
Pages use clean URLs (`/about/`), so open them through a small local server, not by double-clicking:

    cd volgo-website
    python3 -m http.server 8000      # then open http://localhost:8000
    # or: npx serve   |   VS Code "Live Server" extension

## Folder map
| Path | What it is |
|---|---|
| `index.html` | Home |
| `about/`, `careers/`, `contact/` | Company pages |
| `travel-hospitality/`, `technology/`, `creative-studio/`, `construction-project-management/`, `education-trade/` | The 5 division pages |
| `css/style.css` | All styles. Brand colours are at the top (`:root`). |
| `js/main.js` | All motion and interaction, one small function per feature |
| `assets/` | Favicon and social share image (`og-image.png`) |
| `sitemap.xml`, `robots.txt`, `site.webmanifest`, `404.html` | SEO and hosting files |

Each page is its own folder with an `index.html`. The header and footer are repeated in every page on purpose: search engines read them without JavaScript.

## Design
Quiet, professional style on WHITE pages with a nature theme (Karthick, Dec 21: "nature theme for every page, remove background colour"). Each page's hero has realistic painted mountains (assets/img/mountains.webp, made by a small numpy script) with the tree planted on the grass, a few birds gliding across the sky, and its own plants standing on the front hills (grass strip only on the home hero) (PLANTS in the generator): Home = bushes + flowers around the VolGO tree, whose leaves are recoloured to brand yellow, orange and red (bushes appear only on the home hero; the tree does not sway), Travel = palms, Technology = pines + fern, Creative = flower meadow, Construction = pines, Education = saplings + coconut palms, About = flowers + saplings, Careers = growing saplings, Contact = fern + flowers. Service pages use their division's scene. Plant artwork is SVG made by greenery.py (assets/img/*.svg). Aluminium-white page background, all text in black, with a living layer (soft drifting silver-grey glows, one small yellow glow, floating pollen, faint brushed-steel streaks and a light sheen sweeping across; glossy glass cards and buttons; CSS only). One typeface (Inter), 8px grid, thin line icons, no coloured section backgrounds. #FFC800 is an accent only.

Home hero = the VolGO tree (assets/img/volgo-tree.webp): one trunk labelled VolGO, five branches that link to the five divisions. Branch positions live in `TREE_BRANCHES` in the generator (x%, y% of the image).

Photos: assets/img/aud-*.webp are AI-generated stand-ins for the "What brings you to VolGO?" tabs. Swap them for real VolGO photos (same names, 4:3) before launch. aud-owners and aud-jobs are crops of the other photos for now.
Brand yellow `#FFC800` is an accent only (primary buttons, small marks, focus rings, progress). Never a section background; text on yellow is dark.

## Motion (subtle on purpose)
- Headline words rise once; sections fade up once as you scroll.
- Each page's hero shows a different product-style UI card whose rows fade in one by one:
  Home = the VolGO tree (grows in, sways, sunlight on the leaves, branch labels pop in) in a nature scene: sky, soft sun and rays, blurred leaves in the corner, green hills, drifting leaves · Technology = code + build log · Creative = project board ·
  Construction = milestone tracker with progress bar · Education = student application tracker ·
  Travel = booking form · About = company at a glance · Careers = open roles · Contact = enquiry status.
- "What brings you to VolGO?" tabs: the photo slides in and zooms slowly (Ken Burns) on every tab switch.
- Cards lift 2px on hover. Everything stops for "reduce motion" users.

## SEO already done
- Unique `<title>`, meta description, canonical, Open Graph tags and one H1 per page (copy from the content pack)
- Structured data: Organization + WebSite (home), BreadcrumbList (inner pages), FAQPage + Service (Education & Trade), AboutPage, ContactPage
- `sitemap.xml`, `robots.txt`, `lang="en-IN"`, semantic HTML, alt-free emoji icons marked `aria-hidden`, skip link, keyboard focus styles
- Fonts preconnected; no heavy libraries

## Admissions
Education & Trade (`/education-trade/#admissions`) has a 5-step admission journey, a free-consultation enquiry form and an FAQ (with FAQ schema). All copy is taken from the content pack; no fees, dates or success rates were added.

## Before launch (checklist)
1. Find and replace `https://www.YOUR-DOMAIN.com` in all files with the real domain.
2. Replace every yellow dashed `[placeholder]` (address, phone, email, hours, photos, job titles, socials, portfolio, game screenshots, roles, internship terms).
3. Forms: set `action="..."` on the 3 forms (Careers, Education, Contact) to a backend such as Formspree, Netlify Forms or your own API. Careers needs one that accepts file uploads.
4. Analytics: paste the Google Tag Manager snippet (commented in each page `<head>`), add GA4 inside GTM, mark `apply_job` as the main conversion. Forms also send `admission_enquiry` and `contact_message` events.
5. Submit `sitemap.xml` in Google Search Console.
6. Add real social links in the footer and the Organization schema `sameAs` list.

## Content rules
- No location name in the visible design (Karthick, Dec 21). Realistic photos only where they show people using VolGO. The office city stays only in the Organization schema for local SEO.

## Background (latest)
Warm daylight: white fading to soft ivory, a faint dot grid at the top,
and slow gold/peach "sunlight" glows. Cards are plain white with a warm
hairline border. All text black; yellow only as an accent.

## Liquid glass + partners (latest)
Hero text blocks, the tree's branch pills and sign, and the hero cards
use a plain-CSS "liquid glass" (backdrop blur + saturate, bright edge
rim, slow sheen), based on the team's GlassPanel React component.
Home has a "Clients & partners" row just above the footer (Goibibo,
Booking.com, Treebo, MakeMyTrip, Agoda, Tripadvisor). Booking.com and
Tripadvisor logos come from Simple Icons (assets/img/partners/). For the
others, add the official logo file there and set it in PARTNERS in build.py.

## Latest changes
- Travel & Hospitality hero: animated room scene (plane in the window,
  suitcase rolls in, pillows drop, blanket slides, lamp on, key card, bell).
- No green leaf pattern or green boxes anywhere (hero landscapes stay).
- About: "VolGO at a glance" strip removed. Careers: photo under "Apply".

## Home page video credits
The home page clips in `assets/video/` are real footage from Pexels (free for commercial use, no attribution required; credit given as thanks):
- home-travel.mp4: Joerg, pexels.com/video/34366246
- home-villa.mp4: Philippe, pexels.com/video/17692982
- home-hotel.mp4: Alex, pexels.com/video/11050698
- home-tech.mp4: cottonbro, pexels.com/video/6804121
- home-gaming.mp4: Atahan, pexels.com/video/30470987
- home-interiors.mp4: Max, pexels.com/video/7533207
To swap a clip: export 6 s, 1600x900, H.264 MP4 without sound, put it in assets/video/ and list it in SLIDES in the generator.
- home-education.mp4: Usman, pexels.com/video/29418761
- home-creative.mp4: Pachon, pexels.com/video/15200535
- home-construction.mp4: ŠIBaj, pexels.com/video/6033941
Home background music: "Calm Piano 1 (Vaporware)" by The Cynic Project (cynicmusic.com), CC0, from opengameart.org/content/calm-piano-1-vaporware. File: assets/video/home-ambience.mp3. It starts off; visitors turn it on with the Sound on button.
- home-rides.mp4: JIUN-JE, pexels.com/video/34699554
