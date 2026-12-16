// לשון זכר / נקבה במסכים של הלקוחה.
// גרסה למשפחות (מאגר שמסומן "לשון זכר" בניהול) – הכל בלשון זכר: משתתפים, מחוברים, הקישו...
// נשמר בדפדפן, כדי שגם מסך הכניסה (אחרי היציאה מהמשחק) ידבר באותה לשון
let male = false;
try {
  male = localStorage.getItem('seker_male') === '1';
} catch {}
export const setMale = (v) => {
  male = !!v;
  try {
    localStorage.setItem('seker_male', male ? '1' : '0');
  } catch {}
};
export const isMale = () => male;
// w('משתתפות', 'משתתפים')
export const w = (f, m) => (male ? m : f);
