-- משתתפת שהוסרה באמצע משחק: נשארת בטבלה (כדי שמספרי התשובות של האחרות לא יזוזו), אבל לא משתתפת יותר
ALTER TABLE players ADD COLUMN removed INTEGER DEFAULT 0;
