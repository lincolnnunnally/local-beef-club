# Local Beef Club: how the brokerage works and what it needs

Checked December 6, 2026 against the sources at the bottom. This is research, not legal advice. Get the
state's answers in writing before the first paid order (see "Questions for the state").

Builds on `docs/MARKETPLACE-LAUNCH.md`. That document's gates stay in force: no orders, deposits or
payouts until Lincoln confirms regulatory and contractual readiness.

## The two ways to sell, in plain words

There is no single "beef broker license". What the Club needs depends on what the family is buying.

| | Path 1: buy the cuts | Path 2: buy a share of the animal |
|---|---|---|
| What the family buys | Packaged, labeled meat (a box, ground, steaks) | Part of a live animal, before it is killed |
| How it is processed | Under inspection: an inspector checks every animal and the meat gets a stamp | "Custom": no inspector on each animal; the plant is processing it for its owners |
| Stamp on the package | Georgia or USDA inspection mark | "Not for Sale" |
| Who can eat it | Anyone. Can be sold to families, restaurants, stores | Only the owners, their household and guests. Never resold, never to a restaurant |
| What the Club is | A **meat broker** | A **livestock broker** (it is helping sell live animals) |
| What the Club must have | A registration with the Georgia Meat Inspection Section (a form) | A Georgia livestock dealer/broker license with a surety bond, and likely federal Packers and Stockyards registration, a bond and a separate bank account for ranchers' money |
| Can it reach restaurants | Yes | No |

"State-inspected" and "USDA-inspected" are both Path 1. The only difference is where the meat may be sold:
state-inspected stays in Georgia; USDA-marked can cross state lines.

**Recommendation: start with Path 1.** It serves families and restaurants with one registration, and
McLemore's is already an inspected plant. Path 2 is legal, but it carries a bond and tighter rules, and one
mistake (selling a share after slaughter, or passing the meat on) makes it illegal meat. Add it later if
families ask for whole, half or quarter animals at a lower price per pound.

## Path 1: the structure that works

**The rancher keeps the animal and sells the meat. The Club finds the buyers and takes a commission.**

1. The rancher owns the animal all the way through slaughter.
2. McLemore's kills, cuts, packs and labels it under inspection, and holds it frozen.
3. The rancher is the seller. The buyer (a family or a restaurant) buys inspected, labeled meat.
4. The Club takes the order, takes its commission, and never owns the animal or the meat.
5. The buyer picks up at the plant, or the meat rides straight from the plant to the buyer.

Under Georgia law that makes the Club a **meat broker**: a business "buying or selling, on commission,
carcasses, parts of carcasses, meat, or meat food products ... or otherwise negotiating purchases or sales
of such articles other than for his or her own account" (O.C.G.A. § 26-2-62(11)). A meat broker registers
with the state. It is a registration, not an inspection or a facility license.

The same registration covers both sides of the business: families and restaurants.

## What the Club needs

| What | Who issues it | Why | Status |
|---|---|---|---|
| Meat broker registration | Georgia Dept. of Agriculture, Meat Inspection Section, 404-656-3673 | Required of every meat broker within 90 days of starting (O.C.G.A. § 26-2-131; Rule 40-10-1-.22(5)). Report a name or address change within 15 days. | Not filed. Fee not found in the rule; ask. |
| Transaction records | Kept by the Club | Brokers must keep records that "fully and correctly disclose all transactions" (Rule 40-10-1-.22(1)). The desk already stores every reservation; add the rancher, plant, lot and buyer per sale. | Partly built |
| FSIS Form 5020-1, Registration of Meat and Poultry Handlers | USDA FSIS | The federal twin of the state registration, for brokers "in or for commerce" (9 CFR 320.5). Needed once any meat carries the USDA mark or crosses a state line. Georgia's Meat Inspection page links the same form. | File with the state registration |
| Business entity, EIN, bank account, Vidalia/Toombs business license | Lincoln | Already an owner decision in the launch document. The registrations go in the entity's name, so this comes first. | Open |
| Georgia sales tax number | Georgia Dept. of Revenue | A marketplace that takes payment for its sellers must collect and remit once Georgia sales pass $100,000 in a year. Before that the rancher, as seller, collects. | Open |
| Product liability insurance | Private | Not a license. A restaurant will ask for a certificate. | Open |

### What the Club does not need, as long as it stays a broker

- **A meat plant or inspection license.** The plant holds it.
- **A livestock dealer license and bond.** Georgia's dealer/broker license covers people "buying livestock
  ... for resale" or "buying livestock ... for slaughter" (O.C.G.A. § 4-6-1(3)). The Club buys no livestock.
- **Packers and Stockyards registration and bond.** Those are for businesses that sell live animals on
  commission or buy them. Ranchers "marketing their own livestock" are not covered.

Each of those three comes back the moment the Club buys an animal, or sells live animals for a commission.

### What changes if the Club touches the meat

- **Delivering boxes ("short local run").** Selling frozen meat from a vehicle takes a Georgia **Mobile Meat
  Sales License** (Food Safety Division, 12 months). The vehicle needs mechanical refrigeration and frozen
  packages must be sold unbroken. Until that license exists, offer pickup at the plant only.
- **Storing meat anywhere but the plant.** A freezer the Club runs is a food sales establishment or a
  warehouse and needs its own license. Keep the product on McLemore's floor.
- **Buying the meat and reselling it.** The Club becomes a wholesaler (same registration) and the seller of
  record, with the liability, the sales tax and the storage licensing that go with it.

## Where the meat can go

McLemore's Abattoir, 1912 Center Drive, Vidalia is **Georgia state-inspected, Establishment 53**, slaughter
and processing, cattle and hogs (Georgia Directory of Licensed Meat Plants, June 2026). It is not on the
federal list.

| Buyer | State-inspected (McLemore's today) | Federal mark |
|---|---|---|
| Georgia family | Yes | Yes |
| Georgia restaurant, caterer, venue, grocery | Yes | Yes |
| Anyone in Florida | **No** | Yes |
| Shipped across any state line | **No** | Yes |

Two ways to reach Florida later:

1. **Cooperative Interstate Shipment.** Georgia joined on July 28, 2026. A state-inspected plant that
   applies and meets federal requirements can ship across state lines under the USDA mark. McLemore's would
   have to apply; nothing found says it has.
2. **A federally marked plant.** Nearest ones with cattle slaughter in the June 2026 directory: Circle F
   Farms Meat Processing, Baxley (T/A 1155) and 920 Fries Frozen Foods, Millen (T/A 46622).

Florida has no state meat inspection program, so only federally marked meat can be sold there.

## Selling to restaurants

Same broker structure, with these additions:

- **Inspected only.** A restaurant may serve only meat that passed state or federal inspection and carries
  the legend. Custom-exempt meat is stamped "Not for Sale" and can never go to a restaurant or store.
- **The label is the proof.** Each case must carry the plant's inspection legend and establishment number.
  Give the restaurant an invoice naming the rancher, the plant and the lot. Health inspectors ask for it.
- **Claims.** "Grass-fed", "no hormones" and similar claims on a label go through the plant's label
  approval. On the site, publish only what the rancher has signed (already the rule in `catalog.ts`).
- **Sales tax.** A restaurant buying to resell gives a Georgia resale certificate (form ST-5); keep it on file.
  Sales to families: food for home use is exempt from the 4% state tax, but local sales tax still applies.
- **Delivery.** Restaurants expect delivery. Either the plant or rancher delivers, or the Club gets the
  Mobile Meat license first.
- **Payment terms.** Restaurants pay on invoice. Decide who carries the wait: the rancher or the Club.

## Live animal shares: keep disabled

Selling a family a share of a live animal, processed custom-exempt, is a different business:

- Every share must be sold **before** slaughter and the owners recorded at the plant.
- The meat is "Not for Sale". It cannot be resold, split after the fact, or sold to a restaurant.
- Selling live animals for a rancher on commission makes the Club a livestock market agency: federal
  Packers and Stockyards registration, a bond and a custodial bank account, plus Georgia's license and bond
  ("anyone who buys or sells livestock on commission must be licensed with the state").

The inspected-meat brokerage above needs none of that. Leave shares off.

One possible lighter version, **not confirmed**: the rancher sells the shares himself (ranchers marketing
their own animals are outside the federal rules) and pays the Club a flat advertising fee instead of a
commission. Whether Georgia still treats the Club as a livestock broker in that case is question 6 below.

## Money

- Use Stripe Connect with each rancher as a connected account. The buyer pays the rancher; the Club's
  commission is the application fee. The Club never holds the rancher's money.
- The 10% fee with 3 points to a host (launch document) fits the broker definition. Host rewards stay off
  until the referral and tax questions in the launch document are answered.

## Questions for the state (get the answers by email)

Meat Inspection Section, 404-656-3673:

1. We take orders online for a rancher's state-inspected beef and are paid a commission. We never own or
   handle the meat. Is the meat broker registration all we need from your section? What is the fee?
2. Does the rancher need anything beyond using an inspected plant to sell packaged beef to families and to
   restaurants?

Retail Food Program, RetailFoodInfo@agr.georgia.gov, 404-656-3627:

3. The Food Act counts internet sales as retail food sales. Does an order-taking site that never holds
   product need a Food Sales Establishment License, or does the license sit with whoever holds the meat?
4. If buyers pick up frozen boxes at the plant, is any license needed beyond the plant's own?
5. What does the Mobile Meat Sales License cost, and does one license cover delivery to both homes and
   restaurants?

Livestock licensing (Warehouse and Bonding, through the Department's main line):

6. If a rancher sells shares of his own live animal to families and pays us a flat advertising fee, not a
   commission, do we need the livestock dealer/broker license and bond? If we do, what bond amount?

## Order of work

1. Entity, EIN, bank account.
2. Calls already on the list: McLemore's and Semiema. Add: will McLemore's hold boxes and release them to
   named buyers, and would it apply for interstate shipment.
3. File the Georgia meat broker registration and FSIS Form 5020-1. Send the questions.
4. Written rancher agreement: rancher is seller, owns the animal through slaughter, signs raising claims,
   carries recall duty with the plant; Club's commission and payment timing.
5. Stripe Connect, sales tax number, insurance.
6. One Georgia-only drop, pickup at the plant. Restaurants in the same drop for ground and steaks.
7. Later: Mobile Meat license for delivery; Florida through interstate shipment or a federal plant.

## Not verified

- The fee and form for the Georgia broker registration (not published in the rule).
- Mobile Meat Sales License fee.
- Whether a site that never holds product needs a Food Sales Establishment License (question 3).
- The $100,000 marketplace threshold is from a Georgia Department of Revenue bulletin summary; confirm with
  the Department or an accountant before relying on it.
- Florida's permit for selling packaged meat there (a mobile food permit is named in University of Florida
  material; not confirmed with the Florida Department of Agriculture).
- Host referral pay, fundraising rules and income reporting (still open in the launch document).

## Sources

- O.C.G.A. § 26-2-62(11) (meat broker defined), § 26-2-131 (registration), § 4-6-1 and § 4-6-3 (livestock dealers), read at law.onecle.com
- Ga. Comp. R. & Regs. 40-10-1-.22 (records and registration), 40-10-1-.04 (exemptions): https://www.law.cornell.edu/regulations/georgia/Ga-Comp-R-Regs-R-40-10-1-.22
- 9 CFR 320.5: https://www.law.cornell.edu/cfr/text/9/320.5
- Georgia Directory of Licensed Meat Plants, June 2026: https://www.agr.georgia.gov/sites/default/files/documents/meat-inspections/directory-of-licensed-meat-plants.pdf
- Georgia Meat Inspection Section: https://agr.georgia.gov/meat-inspection
- Georgia meat license types: https://www.agr.georgia.gov/meat-processing-license-types
- Mobile Meat Sales License application: https://agr.georgia.gov/sites/default/files/documents/food-safety/mobile-meat-license-application.pdf
- Georgia retail farmers market FAQ (mobile sales, inspection legends): https://agr.georgia.gov/retail-farmers-market-faq
- Georgia Warehouse and Bonding (livestock commission licensing): https://www.agr.georgia.gov/warehouse-bonding
- USDA Packers and Stockyards, who is regulated: https://www.ams.usda.gov/rules-regulations/packers-and-stockyards-act/regulated-entities/faq
- USDA market agency duties: https://www.ams.usda.gov/rules-regulations/packers-and-stockyards-act/regulated-entities/market-agency
- Georgia joins Cooperative Interstate Shipment, July 28, 2026: https://www.ncat.org/news/georgia-joins-cooperative-interstate-shipment-program/
