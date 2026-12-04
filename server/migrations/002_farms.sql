-- Turn "stores" into farms: add a description and a photo URL (both optional).
BEGIN;

ALTER TABLE stores
    ADD COLUMN description TEXT,
    ADD COLUMN image_url   TEXT;

COMMIT;