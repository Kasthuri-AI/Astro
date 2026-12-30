// Static astrological tables. Planet index: 0 Sun,1 Moon,2 Mars,3 Mercury,4 Jupiter,5 Venus,6 Saturn,7 Rahu,8 Ketu
export const PLANETS=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
export const RASIS=['Mesham','Vrushabham','Mithunam','Karkatakam','Simham','Kanya','Tula','Vrushchikam','Dhanussu','Makaram','Kumbham','Meenam'];
export const NAKSHATRAS=['Ashwini','Bharani','Krittika','Rohini','Mrigasira','Arudra','Punarvasu','Pushyami','Ashlesha','Makha','Pubba','Uttara','Hasta','Chitta','Swati','Vishakha','Anuradha','Jyeshtha','Moola','Purvashadha','Uttarashadha','Shravanam','Dhanishta','Shatabhisham','Purvabhadra','Uttarabhadra','Revati'];
export const DASA_ORDER=[8,5,0,1,2,7,4,6,3];            // Ketu Venus Sun Moon Mars Rahu Jupiter Saturn Mercury
export const DASA_YRS=[6,10,7,17,16,20,19,18,7];       // by planet index
export const SIGN_LORD=[2,5,3,1,0,3,5,2,4,6,6,4];
export const REL=[[0,1,1,0,1,-1,-1],[1,0,0,1,0,0,0],[1,1,0,-1,1,0,0],[1,-1,0,0,0,1,0],[1,1,1,-1,0,-1,0],[-1,-1,0,1,0,0,1],[-1,-1,-1,1,0,1,0]];
