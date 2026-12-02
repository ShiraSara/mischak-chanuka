-- איזו גרסה (מאגר שאלות) כל קוד פותח ללקוחה: JSON של מזהי מאגרים. NULL = כל הגרסאות הפעילות (קודים ישנים)
ALTER TABLE codes ADD COLUMN banks TEXT;
