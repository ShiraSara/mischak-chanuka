// לשון זכר / נקבה במסכים של הלקוחה.
// גרסה למשפחות (מאגר שמסומן "לשון זכר" בניהול) – הכל בלשון זכר: משתתפים, מחוברים, הקישו...
let male = false;
export const setMale = (v) => {
  male = !!v;
};
export const isMale = () => male;
// w('משתתפות', 'משתתפים')
export const w = (f, m) => (male ? m : f);
