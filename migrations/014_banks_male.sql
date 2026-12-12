-- מאגר "למשפחות": המסכים של הלקוחה בלשון זכר (משתתפים, מחוברים...)
ALTER TABLE banks ADD COLUMN male INTEGER DEFAULT 0;
UPDATE banks SET male = 1 WHERE name LIKE '%משפח%';
