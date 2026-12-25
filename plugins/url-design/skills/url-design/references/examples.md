# Before → after

Real examples from the sources, grouped by the rule they show.

## Shorter words, standard forms
| Before | After | Why |
|---|---|---|
| `/about-our-company/` | `/about` | standard short form |
| `/about-us/our-team-members` | `/about/team` | standard forms, no filler |
| `/frequently-asked-questions/` | `/faq` | abbreviation everyone knows |
| `/press-releases-announcements/` | `/press` | one word covers it |
| `/designing-digital-products/` | `/product-design` | keyword, not sentence |
| `/delivering-new-features/` | `/deliver-features` | verb stem, filler dropped |
| `/blog/this-is-my-very-first-blog-post` | `/blog/very-first-blog-post` | slug ≠ title |
| `/blog/10-tips-for-website-content` | `/blog/website-content` | numbers rot |

## Fewer levels
| Before | After |
|---|---|
| `/locations/us/nebraska/lincoln/havelock` | `/locations/havelock` |
| `/about/locations/usa/nebraska/lincoln/havelock` | `/locations/havelock` |
| `/category/products/footwear/shoes123` | `/shoes` |

## Hide the machinery
| Before | After |
|---|---|
| `https://www.un.com/plenary/en/home.html` | `live.un.com/plenary` |
| `/Articles.aspx?articleid=12` | `/articles/about-the-moon` |
| `/index.cgi?noback=1&groundsid=97` | `/grounds/city` |
| `/tabid23/` | `/licensing` |
| `/blog/archive.php?cat_id=25&page=4` | `/blog/category/music/page/4` |
| `/products/view/?product_id=65847135468` | `/products/awesome-product-title` |
| `/forums/view_topic.phtml?topic_id=25874` | `/forums/topic/best-blues-albums-of-2023` |
| `/index.php?topic=42&area=3a5ebc944f41daa6f849f730f1` | `/wiki/aviation` |
| `example.europa.eu/en/?:573478904834808097946` | `example.europa.eu/en/about-us` |

## One long URL, step by step (USDA FPAC)
```
/services/default/php/forms/departmentoflongnames/longnamecreationservice/index.php?action=create
/services/default/php/forms/departmentoflongnames/longnamecreationservice/index.php   make "create" the default
/departmentoflongnames/longnamecreationservice                                       hide the technology
/department-of-long-names/long-name-creation-service                                 hyphens
/department-of-long-names/make-long-names                                            plain verb phrase
make-long-names.bureauofnames.gov                                                    a standalone service gets its own host
```

## Characters
| Before | After |
|---|---|
| `/resources_for_queenslanders/one_thing_or_another/` | `/resources-for-queenslanders/one-thing-or-another` |
| `/Race%20Bookmakers%20Agent%20Licence%20Renewal%20Application%202007.rtf` | `/race-bookmakers-agent-licence-renewal-2007.rtf` |
| `/DOCUMENTS/CURRENT/D/DocumentAbcA67.pdf` | `/documents/annual-report-2024.pdf` |
| `/Blog/Latest-Posts` | `/blog` |
| `/userProfile`, `/user_profile` | `/user-profile` |
| `/greendress` | `/green-dress` |
| `/gemüse` | `/gemuese` (or `/vegetables`) |

## Parameters
| Before | After |
|---|---|
| `?color=blue&color=red&color=white` | `?color=blue,red,white` |
| `?[category:dresses][sort:price-low-to-high]` | `?category=dresses&sort=price-low-to-high` |
| `?q=shoes&page=1&filter=` | `?q=shoes` |
| `/search/noheaders?sessionid=6EE2BF1A…` | `/search` (session in a cookie) |
| `?parm=3` | `?page=3` |

## Stop words: read it back
| Stripped | Meaning lost? | Keep |
|---|---|---|
| `/i-ate-my-family` | yes | `/i-ate-with-my-family` |
| `/my-kid-annoying` | yes | `/my-kid-is-not-annoying` |
| `/practicing-drums-hard` | yes | `/practicing-drums-can-be-hard` |

## Too short
`sive.rs/u`, `sive.rs/pnt`, `sive.rs/shc`: memorable only to the owner. Short links are fine as *aliases* that redirect to a descriptive URL, not as the canonical URL.

## Forms (VA.gov)
| Wrong | Right |
|---|---|
| link to `/apply-for-health-care-form-10-10ez/introduction` | link to `/apply-for-health-care-form-10-10ez/` |
| `/form/page1/page2/page3` | `/form/page1`, `/form/page2`, `/form/page3` |
| `/form/chapter-3-dependents/contact` | `/form/dependent-1-contact` |

## Hosts
| Before | After |
|---|---|
| `www.longnamecreationservice.departmentoflongnames.bureauofnames.gov` | `lncs.bureauofnames.gov` or `make-long-names.bureauofnames.gov` |
| `fsassy.gov` | `fsa-ssy.gov`, ideally `ssy.fsa.gov` |
| `na111.salesforce.com` | `acme.salesforce.com` |
| `queenslandgovt.gov.au` | `queensland-govt.gov.au` |

## A shop, before launch
From a test review of a Next.js plant shop. Nothing was live, so no redirects.
| Before | After | Why |
|---|---|---|
| `/Home` | `/` | the home page is the root |
| `/about-us`, `/contact-us` | `/about`, `/contact` | standard short forms |
| `/shop?Category=&sortBy=priceAsc&page=1&color=green&color=white` | `/shop/indoor-plants?color=green,white&sort=price-low` | category in the path; empty key and `page=1` gone; one-word keys; short lowercase values; commas |
| `/shop/product/8823441190` | `/products/monstera-deliciosa` | words, not a database ID; one URL whatever the category |
| `/blog/10-best-new-indoor-plants-for-2026` | `/blog/best-indoor-plants` | count, "new" and the year all go stale (updated in place each year) |
| `/my_account/orders` | `/account/orders` | hyphens; "my" adds nothing |
| `/checkout/step1/step2` | `/checkout/shipping`, `/checkout/payment` | flat steps, named for what they ask |
| `/order-confirmation?email=jane@x.com&orderId=55` | `/checkout/confirmation` (order from the session) | no personal data; no guessable IDs |

