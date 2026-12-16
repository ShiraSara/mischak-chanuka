-- ערבוב בין הנושאים לפי מאגר (נקבע במסך הניהול; הלקוחה עדיין יכולה לשנות בהכנה)
ALTER TABLE banks ADD COLUMN mix INTEGER DEFAULT 0;
