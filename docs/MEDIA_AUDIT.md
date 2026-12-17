# Media audit — frontend redesign branch

**Snapshot:** 2026-12-17  
**Branch:** `frontend/premium-editorial-redesign`  
**Status:** NOT READY FOR COMMERCIAL MEDIA RELEASE

This is a branch-level summary of the current photo catalogue. Regenerate the detailed placement report by running `npm run audit:media` before merge/release. The audit allows HTTPS sources for `licensed-review-pending` draft photography, but it still exits with NOT READY while those assets await rights review. Approved media must be stored locally under `public/media/`.

## Distinct photographic sources

| Asset | Creator | Source page | Platform license | Current status |
|---|---|---|---|---|
| Pexels 29991415 | Antonio Friedemann | [Pexels](https://www.pexels.com/photo/elegant-portrait-of-a-woman-with-long-dark-hair-29991415/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 9992816 | Alex Urezkov | [Pexels](https://www.pexels.com/photo/a-man-having-a-haircut-9992816/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 9992818 | Alex Urezkov | [Pexels](https://www.pexels.com/photo/a-man-having-a-haircut-in-a-barber-shop-9992818/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 29555677 | Doğan Alpaslan Demir | [Pexels](https://www.pexels.com/photo/professional-hair-coloring-session-in-salon-29555677/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 29189919 | SIE7E | [Pexels](https://www.pexels.com/photo/professional-hair-styling-session-in-salon-29189919/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 2504952 | Rene Terp | [Pexels](https://www.pexels.com/photo/woman-styling-hair-of-customer-2504952/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 10024237 | Alex Urezkov | [Pexels](https://www.pexels.com/photo/a-barber-drying-the-hair-of-a-customer-using-blow-dryer-10024237/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 7750130 | Max Vakhtbovych | [Pexels](https://www.pexels.com/photo/wide-shot-of-a-hair-salon-7750130/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 37472879 | Alexander Mass | [Pexels](https://www.pexels.com/photo/bride-getting-ready-with-elegant-hairdo-37472879/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 7128583 | cottonbro studio | [Pexels](https://www.pexels.com/photo/close-up-photo-of-hair-styling-7128583/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 32894759 | Ayumi Photo | [Pexels](https://www.pexels.com/photo/elegant-hairstyle-preparation-in-a-salon-setting-32894759/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 29546551 | Doğan Alpaslan Demir | [Pexels](https://www.pexels.com/photo/close-up-of-hair-coloring-process-in-salon-29546551/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |
| Pexels 4625645 | Antoni Shkraba | [Pexels](https://www.pexels.com/photo/a-man-doing-a-haircut-on-his-client-4625645/) | [Pexels License](https://www.pexels.com/license/) | Rights review pending |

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
