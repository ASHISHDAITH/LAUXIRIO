# Media audit — merged frontend redesign

**Snapshot:** 2026-12-17  
**Branch:** `main` (PR #49 merged from `frontend/premium-editorial-redesign`)  
**Status:** NOT READY FOR COMMERCIAL MEDIA RELEASE

This is the source and rights-status summary for the photo catalogue merged by PR #49. Regenerate the detailed placement report by running `npm run audit:media` before any commercial media release. The audit allows HTTPS sources for `licensed-review-pending` draft photography, but it still exits with NOT READY while those assets await rights review. Approved media must be stored locally under `public/media/`.

## Distinct photographic sources

| Asset | Creator | Source page | Platform license | Current status |
|---|---|---|---|---|
| Pexels 29991415 | Antonio Friedemann | [Pexels](https://www.pexels.com/photo/elegant-portrait-of-a-woman-with-long-dark-hair-29991415/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 17784000 | Alex Ozerov-Meyer | [Pexels](https://www.pexels.com/photo/woman-holding-comb-and-scissors-17784000/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 29555677 | Doğan Alpaslan Demir | [Pexels](https://www.pexels.com/photo/professional-hair-coloring-session-in-salon-29555677/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 2504952 | Rene Terp | [Pexels](https://www.pexels.com/photo/woman-styling-hair-of-customer-2504952/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 7750130 | Max Vakhtbovych | [Pexels](https://www.pexels.com/photo/wide-shot-of-a-hair-salon-7750130/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 37472879 | Alexander Mass | [Pexels](https://www.pexels.com/photo/bride-getting-ready-with-elegant-hairdo-37472879/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 7128583 | cottonbro studio | [Pexels](https://www.pexels.com/photo/close-up-photo-of-hair-styling-7128583/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 32894759 | Ayumi Photo | [Pexels](https://www.pexels.com/photo/elegant-hairstyle-preparation-in-a-salon-setting-32894759/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 29546551 | Doğan Alpaslan Demir | [Pexels](https://www.pexels.com/photo/close-up-of-hair-coloring-process-in-salon-29546551/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 19239103 | Farhad Ibrahimzade | [Pexels](https://www.pexels.com/photo/young-beautiful-woman-having-her-hair-cut-at-the-hairdresser-scissors-cut-the-girls-hair-19239103/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |

## Required disclosures

- Stock portraits do not depict confirmed Velvet Salon and Spa employees, customers or endorsers.
- Stock service/process photography does not show verified Velvet client work or finished client results.
- The stock interior image is not the actual Seawoods premises.
- Artist role labels are not staff profiles; publish named profiles only after identities, biographies and consent are supplied.

## Pending before commercial release

1. Verify the applicable model/property releases and context-specific permissions.
2. Obtain owner approval for the final image selection and placements.
3. Replace stock artist/team images with approved real staff portraits.
4. Replace the interior reference with owner-approved photographs of the actual premises.
5. Replace service/lookbook references with real salon work only when the required client consent and image rights are held.
6. Run `npm run audit:media` and retain the generated detailed report.

The former generated report that listed 22 SVG assets as approved-owned is historical. Those public SVG files and their retired generator have been removed from this branch; the current public media mapping is photographic.
