# Changelog

All notable changes to HA Parcel Card are documented here.

## 1.10.7

- Mailbox summary opens the native Home Assistant More Info dialog for the configured entity.
- When multiple mailbox entities are configured, select an individual entity from the expandable summary.
- Existing mailbox count and automatic hiding when the sum is zero are unchanged.

## 1.10.6

- Fixed ORLEN Paczka sender rendering when Shipment Tracking returns `nadawca` as a structured object.
- The card now uses the sender's `name` first, then first/last name, then email as a fallback instead of displaying `[object Object]`.
- Confirmed that ORLEN account data can expose a carrier number such as `248600869` while Allegro exposes a different `A...` identifier; those records are intentionally not guessed together without a shared identifier.

## 1.10.5

- Fixed Allegro One / One Kurier merging with ORLEN Paczka.
- Allegro One records now register ORLEN as an additional merge carrier when the delivery name indicates Allegro One / One Box / One Punkt / One Kurier.
- Merging still requires an exact non-empty tracking-number match, so unrelated ORLEN parcels are never guessed together.
- After a successful merge, ORLEN remains visible as a source while the parcel can still be grouped under Allegro One as intended.
- Source badges now place ORLEN before Allegro.

## 1.10.4

- Added an automatic fallback to the Allegro Buyer `pickup_deadline` / **Termin odbioru paczki** sensor.
- The card automatically finds the pickup-deadline sensor belonging to the same Allegro config entry as the configured `in_progress` sensor.
- Rows marked `unmatched: true` are added as missing **Do odbioru** parcels, so a parcel present in Allegro's "Moje przesyłki" is not lost just because it could not be matched to an order.
- The fallback extracts the Allegro waybill from values such as `seller: przesyłka AD...`, keeps the pickup deadline and translates the logistics title such as `Pick up your parcel`.
- Only unmatched rows are imported and existing tracking numbers are deduplicated against the normal Allegro order list.

## 1.10.3

- Added Polish translation for Allegro One pickup message `Pick up your parcel` / `Collect your parcel`.
- Translates the pickup deadline prefix `until` to `do` when followed by a localized date.
- Allegro orders delivered by ORLEN Paczka to an Allegro One Box / One Punkt are now displayed under **Allegro One** instead of the **ORLEN** carrier tile.
- ORLEN remains the physical carrier used internally for exact tracking-number merging, so ORLEN integration data can still be merged into the Allegro One entry.

## 1.10.2

- Added Polish translation for Allegro One / One Kurier message `Parcel pending dispatch`.
- Added translation for delayed pickup-point delivery text such as `It will be at the pick-up point later than ... New delivery date coming soon.`.
- Raw One Kurier status `PENDING` is now displayed as `Oczekuje na nadanie`.
- Existing localized weekday/month dates remain translated inside the new message.

## 1.10.1

- Added Polish translation for Allegro/One delivery message `Parcel today at pick-up point`.
- Also handles common spelling variants such as `pickup point` and `pick up point`.
- The message is displayed as `Przesyłka będzie dziś w punkcie odbioru`.

## 1.10.0

- Added ORLEN Paczka support to HA Parcel Card.
- Added a dedicated ORLEN Paczka section to the graphical editor.
- Supports the auto-discovery **ORLEN Paczka (konto)** variant with separate `W drodze` and optional `Do odbioru` sensor entities.
- Also supports the simpler track-by-number ORLEN source using only the `W drodze` entity.
- Reads ORLEN `w_drodze[]`, `do_odbioru[]`, `active_count`, sender and pickup-point fields.
- Maps ORLEN pickup, transit, delivery, return and problem states to the card's canonical statuses.
- ORLEN parcels participate in the unified carrier tiles and exact tracking-number merging with Allegro when identifiers match.

## 1.9.3

- Added Polish translations for Allegro One / One Kurier delivery messages.
- Translates messages such as `Your parcel is on its way to point`, `Your parcel is ready for pickup`, `Your parcel has arrived at point` and related variants.
- Canonical raw statuses such as `IN_TRANSIT` and `AVAILABLE_FOR_PICKUP` are now displayed using the card's Polish status labels.
- Unknown delivery messages still remain unchanged instead of being guessed.

## 1.9.2

- Fixed missing pickup QR after Allegro + InPost merge.
- QR rendering is no longer blocked by a temporarily stale merged parcel status.
- When Allegro Buyer 0.3.0 returns pickup code + receiver phone but no QR payload, InPost QR is reconstructed as `P|phone|code`.
- InPost QR is never generated from the pickup code alone.
- Merged InPost + Allegro parcels now use the higher-priority status, so `AVAILABLE_FOR_PICKUP` wins over stale `IN_TRANSIT`.
- Preserved Allegro pickup metadata through generic carrier merges.

## 1.9.1

- Added Polish translations for Allegro Buyer delivery descriptions and details.
- Translates messages such as `Parcel dispatched`, `Out for delivery`, `Ready for pickup`, `Delivered` and common related states.
- Translates estimated-delivery prefixes such as `Estimated delivery to:`.
- Localizes compact English dates such as `Tue Oct 27` to Polish (`wt. 27 października`).
- Normalizes non-breaking spaces and common HTML-space entities returned in delivery text.

## 1.9.0

- Added compatibility with Allegro Buyer 0.3.0.
- Pickup code, receiver phone number and QR are now loaded from the response-only `allegro.get_pickup_code` service.
- Allegro config entry is resolved automatically from the configured `in_progress` entity, including setups with multiple Allegro accounts.
- Added support for new Allegro parcel metadata: pickup point ID/name/description/address, delivery status/description/details and pickup deadline.
- Added exact matching against the single `waybill` returned by Allegro Buyer, improving Allegro + InPost/DPD/DHL merging when the public `AD...` identifier differs from the carrier waybill.
- Multiple Allegro waybills are intentionally not used as automatic merge aliases to avoid collapsing several physical parcels into one.
- Pickup secrets remain in the card's runtime memory and are never written to Lovelace configuration.
- Kept compatibility with Allegro Buyer 0.2.x sensor attributes.

## 1.8.4

- Fixed duplicate tracking links after merging Allegro with InPost, DPD or DHL.
- If Allegro already provides a direct link to the same carrier, Parcel Card now shows it only once.
- Generated carrier tracking links are still used when Allegro does not provide a direct carrier link.

## 1.8.3

- Anonymized README examples.
- Added generated tracking links for InPost, DPD and DHL.
- Preserved Allegro-provided tracking links alongside carrier tracking links.
- Separated Allegro tracking identifiers from carrier waybill numbers.
- Allegro Delivery `AD...` identifiers are not incorrectly sent to DPD/DHL trackers.
- Documented the limitation of merging Allegro Delivery `AD...` identifiers with a different DPD/DHL waybill.

# Changelog

All notable changes to HA Parcel Card are documented here.

## 1.8.2

- Improved DHL support based on `jrx-code/hassio-integration-shipment-tracking`.
- Added DHL + Allegro merging by carrier and non-empty tracking number.
- Extended tracking-number extraction from Allegro tracking URLs.
- Added merge diagnostics in the package popup.
- Improved DHL problem-status mapping.
- Empty, null and invalid shipment identifiers are never merged.

## 1.8.1

- Added extended DPD details to the popup.
- Added sender address.
- Added last-update timestamp.
- Added delivery GPS link.
- Added courier name and clickable phone number when available.
- Added DPD multi-piece shipment information.

## 1.8.0

- Added DPD sources.
- Added DHL sources.
- Added support for multiple people/accounts for DPD and DHL.
- Added person/account labels in package details.
- Added generic merging by carrier + tracking number.
- Added `PROBLEM` status.

## 1.7.4

- Added numbering for multiple InPost multiskrytka groups.

## 1.7.3

- Added prominent multiskrytka package badges.
- Preserved multiskrytka metadata after Allegro + InPost merge.

## 1.7.2

- Added expansion of one InPost multiskrytka group into physical parcels.
- Each child parcel can be independently matched with Allegro.

## 1.7.1

- Simplified popup source labels to generic source names such as `InPost | Allegro`.

## 1.7.0

- Simplified InPost configuration to one source entity per person.
- Reads both `do_odbioru[]` and `w_drodze[]` from the InPost `Do odbioru` sensor.

## Earlier versions

Earlier releases introduced carrier grouping, status filtering, popup navigation fixes,
local QR generation, mailbox counters and Allegro/InPost package merging.
